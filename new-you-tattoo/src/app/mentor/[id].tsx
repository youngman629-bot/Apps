import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { getListing, sendIntro } from '../../lib/api';
import { useSession } from '../../lib/session';
import type { Listing } from '../../lib/types';
import { useLoad } from '../../lib/useLoad';
import { Safety } from '../../safety';
import { Button, Byline, Empty, ErrorText, Field, Gap, H1, H2, Icon, Loaded, Note, open, P, Row, Screen, Small, useSubmit } from '../../ui';
export default function MentorScreen() {
  const { id } = useLocalSearchParams<{ id: string }>(); const q = useLoad(() => getListing(id), [id]);
  return <Screen><Loaded q={q}>{(l) => l ? <Detail l={l} /> : <Empty title="This listing is closed" body="The mentor may have filled the seat." />}</Loaded></Screen>;
}
function Detail({ l }: { l: Listing }) {
  const { me, email } = useSession(); const [msg, setMsg] = useState(''); const [contact, setContact] = useState(email); const [sent, setSent] = useState(false); const f = useSubmit();
  return <>
    <Small>{[l.studio, `${l.city}, ${l.state}`].filter(Boolean).join(' · ')}</Small>
    <H1>{l.headline}</H1><Byline p={l.person} /><Gap h={12} /><P>{l.about}</P>
    <H2>Teaches</H2><P>{[l.disciplines.map((d) => d[0].toUpperCase() + d.slice(1)).join(', '), l.styles].filter(Boolean).join('\n')}</P>
    {!!l.expectations && <><H2>Expects</H2><P>{l.expectations}</P></>}
    {!!l.website && <Row title="Website" sub={l.website} onPress={() => open(l.website)} right={<Icon name="open-outline" size={18} />} />}
    <Note>Verified means we reviewed the license details this member gave us. Confirm the license with the state, and get the full agreement in writing before you pay anyone.</Note>
    {me?.id === l.user_id ? <Button kind="line" label="Edit your listing" onPress={() => router.push('/listing')} /> : !l.accepting ? <P muted>This mentor isn’t accepting apprentices right now.</P>
      : sent ? <Empty title="Introduction sent" body="You’ll see the reply under Account, Introductions." action={<Button kind="line" label="View introductions" onPress={() => router.push('/intros')} />} />
      : !me ? <Button label="Join to introduce yourself" onPress={() => router.push('/join')} /> : <>
        <H2>Introduce yourself</H2>
        <Field label="Your message" multiline maxLength={1500} value={msg} onChangeText={setMsg} hint="What you draw, how long you’ve been at it, when you’re available and why this mentor. 40 characters or more." />
        <Field label="How to reach you" maxLength={120} value={contact} onChangeText={setContact} hint="Email or phone. Only this mentor sees it, unless the introduction is reported." autoCapitalize="none" />
        <ErrorText>{f.error}</ErrorText>
        <Button label="Send introduction" busy={f.busy} disabled={msg.trim().length < 40 || contact.trim().length < 5} onPress={() => f.run(async () => { await sendIntro(l.person, msg.trim(), contact.trim()); setSent(true); })} /></>}
    <Gap /><Safety type="mentor" id={l.user_id} person={l.person} after={() => router.back()} />
  </>;
}
