import { useState } from 'react';
import { View } from 'react-native';
import { VIDEO_TOPICS, type VideoTopic } from '../content/videos';
import { addVideo, listVideos, removeVideo, resolveReport, reviewVerification, staffQueue } from '../lib/api';
import { ago } from '../lib/dates';
import { useSession } from '../lib/session';
import { roleLabel } from '../lib/types';
import { useLoad } from '../lib/useLoad';
import { Button, C, Chips, confirm, Empty, ErrorText, Field, H2, Loaded, P, Row, say, Screen, Small, TextLink, useSubmit } from '../ui';
export default function Staff() {
  const { staff, ready } = useSession();
  if (!ready) return null;
  return <Screen>{staff ? <Desk /> : <Empty title="Staff only" body="This page is for moderators." />}</Screen>;
}
const box = { borderBottomWidth: 1, borderColor: C.line, paddingVertical: 14, gap: 6 } as const;
function Desk() {
  const { refresh } = useSession(); const q = useLoad(staffQueue, []); const f = useSubmit();
  const act = (title: string, fn: () => Promise<unknown>) => confirm(title, 'This takes effect immediately.', 'Continue', () => void f.run(async () => { await fn(); await q.reload(); await refresh(); }));
  return <><ErrorText>{f.error}</ErrorText><Loaded q={q}>{({ reports, verifications }) => <>
    <H2>{`Verifications (${verifications.length})`}</H2>
    {!verifications.length && <P muted>None waiting.</P>}
    {verifications.map((v) => <View key={v.id} style={box}>
      <P>{`${v.person?.display_name ?? 'Member'} as ${roleLabel(v.requested_role)}`}</P>
      <Small>{v.work_email ? `Email ${v.work_email} and wait for a reply from that address before approving.` : `${v.license_state} license ${v.license_number || 'not given'}. Match the name on the state’s license search.`}</Small>{!!v.note && <Small>{v.note}</Small>}
      <Button label="Approve" disabled={f.busy} onPress={() => act('Approve this member?', () => reviewVerification(v.id, true))} /><Button kind="line" label="Decline" disabled={f.busy} onPress={() => act('Decline this request?', () => reviewVerification(v.id, false))} />
    </View>)}
    <H2>{`Reports (${reports.length})`}</H2>
    {!reports.length && <P muted>None open.</P>}
    {reports.map((r) => <View key={r.id} style={box}>
      <P>{`${r.reason} · ${r.target_type}${r.author_name ? ` by ${r.author_name}` : ''}`}</P><Small>{[ago(r.created_at), r.details].filter(Boolean).join(' · ')}</Small>
      {r.target_type === 'guide' ? <Small>{`Guide page: ${r.target_id}`}</Small> : <P muted>{r.excerpt ?? 'The content is no longer there, or this is a preview.'}</P>}
      <View style={{ flexDirection: 'row', gap: 24 }}><TextLink label={r.target_type === 'guide' ? 'Mark handled' : 'Keep it'} onPress={() => act('Close this report?', () => resolveReport(r, 'dismiss'))} />
        {['post', 'reply', 'mentor', 'intro'].includes(r.target_type) && <TextLink label="Remove" onPress={() => act('Remove this content?', () => resolveReport(r, 'remove'))} />}
        {!!r.author_name && <TextLink label="Suspend member" onPress={() => act(`Suspend ${r.author_name}? Everything they posted will be hidden.`, () => resolveReport(r, 'suspend'))} />}</View>
    </View>)}</>}</Loaded><VideoDesk /></>;
}
function VideoDesk() {
  const blank = { title: '', creator: '', url: '', why: '' }; const [v, set] = useState(blank); const [topic, setTopic] = useState<VideoTopic>('newyou'); const f = useSubmit(); const q = useLoad(listVideos, []);
  return <><H2>Publish a video</H2>
    <Field label="Title" maxLength={140} value={v.title} onChangeText={(title) => set({ ...v, title })} /><Field label="Creator" maxLength={80} value={v.creator} onChangeText={(creator) => set({ ...v, creator })} />
    <Field label="YouTube or Vimeo link" autoCapitalize="none" keyboardType="url" value={v.url} onChangeText={(url) => set({ ...v, url })} /><Field label="Why it’s worth watching" maxLength={300} value={v.why} onChangeText={(why) => set({ ...v, why })} />
    <Chips wrap label="Topic" value={topic} onChange={setTopic} options={Object.entries(VIDEO_TOPICS) as [VideoTopic, string][]} /><ErrorText>{f.error}</ErrorText>
    <Button label="Publish video" busy={f.busy} onPress={() => f.run(async () => { const url = v.url.trim(); if (v.title.trim().length < 3 || v.creator.trim().length < 2) throw new Error('Add a title and creator.'); if (!/^https:\/\/(www\.)?(youtube\.com|youtu\.be|vimeo\.com)\//i.test(url)) throw new Error('Use a full https YouTube or Vimeo link.'); await addVideo({ title: v.title.trim(), creator: v.creator.trim(), url, why: v.why.trim(), topic }); set(blank); await q.reload(); })} />
    <H2>Published videos</H2><Loaded q={q}>{(l) => <>{l.map((x) => <Row key={x.id} title={x.title} sub={x.creator} right={<TextLink label="Remove" onPress={() => confirm('Remove this video?', x.title, 'Remove', () => { removeVideo(x.id).then(q.reload, (e: Error) => say('Couldn’t remove', e.message)); })} />} />)}</>}</Loaded></>;
}
