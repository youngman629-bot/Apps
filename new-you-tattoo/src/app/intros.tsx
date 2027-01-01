import { Redirect } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { answerIntro, listIntros } from '../lib/api';
import { ago } from '../lib/dates';
import { useSession } from '../lib/session';
import type { Intro } from '../lib/types';
import { useLoad } from '../lib/useLoad';
import { Safety } from '../safety';
import { Button, Byline, C, Empty, ErrorText, Field, Loaded, P, Screen, Small, useSubmit } from '../ui';
const STATUS = { sent: 'Waiting for a reply', accepted: 'Mentor wants to talk', declined: 'Not a match this time' };
export default function Intros() {
  const { me, ready } = useSession(); const q = useLoad(async () => (me ? listIntros() : []), [me?.id]);
  if (ready && !me) return <Redirect href="/join" />;
  return <Screen onRefresh={q.reload} refreshing={q.loading && !!q.data}><Loaded q={q}>{(l) => l.length ? l.map((i) => <Item key={i.id} i={i} mine={i.sender_id === me?.id} reload={q.reload} />) : <Empty title="No introductions yet" body="When you contact a mentor, or an apprentice contacts you, it appears here." />}</Loaded></Screen>;
}
function Item({ i, mine, reload }: { i: Intro; mine: boolean; reload: () => void }) {
  const [reply, set] = useState(''); const f = useSubmit(); const other = mine ? i.mentor : i.sender;
  const send = (s: 'accepted' | 'declined') => f.run(async () => { await answerIntro(i.id, s, reply.trim()); reload(); });
  return (
    <View style={{ borderBottomWidth: 1, borderColor: C.line, paddingVertical: 18, gap: 8 }}>
      <Small color={C.teal}>{`${mine ? 'You wrote to' : 'From'} · ${STATUS[i.status]}`}</Small><Byline p={other} extra={ago(i.created_at)} /><P>{i.message}</P>
      {!mine && <Small>{`Reach them: ${i.contact}`}</Small>}{!!i.reply && <P>{`${mine ? 'Reply' : 'You replied'}: ${i.reply}`}</P>}
      {!mine && i.status === 'sent' && <><Field label="Your reply" multiline maxLength={1500} value={reply} onChangeText={set} hint="Include the next step and how to reach you." /><ErrorText>{f.error}</ErrorText><Button label="I’d like to talk" busy={f.busy} disabled={reply.trim().length < 2} onPress={() => send('accepted')} /><Button kind="line" label="Not a match" disabled={f.busy} onPress={() => send('declined')} /></>}
      <Safety type="intro" id={i.id} person={other} after={reload} />
    </View>
  );
}
