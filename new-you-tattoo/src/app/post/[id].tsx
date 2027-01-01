import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { createReply, getPost, remove } from '../../lib/api';
import { ago } from '../../lib/dates';
import { useSession } from '../../lib/session';
import { CATEGORIES } from '../../lib/types';
import { useLoad } from '../../lib/useLoad';
import { Safety } from '../../safety';
import { Button, Byline, C, confirm, Empty, ErrorText, Field, Gap, H1, H2, Loaded, P, say, Screen, Small, TextLink, useSubmit } from '../../ui';
export default function PostScreen() {
  const { id } = useLocalSearchParams<{ id: string }>(); const { me } = useSession();
  const q = useLoad(() => getPost(id), [id]); const [text, setText] = useState(''); const f = useSubmit();
  const del = (kind: 'posts' | 'replies', rid: string, done: () => void) => confirm('Delete this?', 'It will be removed for everyone.', 'Delete', () => { remove(kind, rid).then(done, (e: Error) => say('Couldn’t delete', e.message)); });
  return (
    <Screen onRefresh={q.reload} refreshing={q.loading && !!q.data}>
      <Loaded q={q}>{(d) => d ? <>
        <Small color={C.teal}>{CATEGORIES[d.post.category]}</Small><H1>{d.post.title}</H1>
        <Byline p={d.post.author} extra={ago(d.post.created_at)} /><Gap h={12} /><P>{d.post.body}</P><Gap h={8} />
        {me?.id === d.post.author.id ? <TextLink label="Delete" onPress={() => del('posts', d.post.id, () => router.back())} /> : <Safety type="post" id={d.post.id} person={d.post.author} after={() => router.back()} />}
        <H2>{d.replies.length === 1 ? '1 reply' : `${d.replies.length} replies`}</H2>
        {d.replies.map((r) => <View key={r.id} style={{ borderTopWidth: 1, borderColor: C.line, paddingVertical: 14, gap: 6 }}>
          <Byline p={r.author} extra={ago(r.created_at)} /><P>{r.body}</P>
          {me?.id === r.author.id ? <TextLink label="Delete" onPress={() => del('replies', r.id, () => void q.reload())} /> : <Safety type="reply" id={r.id} person={r.author} after={() => void q.reload()} />}
        </View>)}
        <Gap />
        {me ? <><Field label="Your reply" multiline maxLength={3000} value={text} onChangeText={setText} /><ErrorText>{f.error}</ErrorText>
          <Button label="Post reply" busy={f.busy} disabled={text.trim().length < 2} onPress={() => f.run(async () => { await createReply(d.post.id, text.trim()); setText(''); await q.reload(); })} /></> : <Button label="Join to reply" onPress={() => router.push('/join')} />}
      </> : <Empty title="This discussion isn’t available" body="It may have been removed or is under review." />}</Loaded>
    </Screen>
  );
}
