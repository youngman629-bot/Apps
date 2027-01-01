import { Redirect, router } from 'expo-router';
import { useState } from 'react';
import { myVerification, requestVerification } from '../lib/api';
import { useSession } from '../lib/session';
import { type Role, roleLabel, STATES } from '../lib/types';
import { useLoad } from '../lib/useLoad';
import { Button, Chips, Empty, ErrorText, Field, H1, Loaded, Note, P, Screen, useSubmit } from '../ui';
const KINDS: Role[] = ['artist', 'mentor', 'studio', 'educator', 'oversight'];
export default function Verify() {
  const { me, ready } = useSession(); const q = useLoad(async () => (me ? myVerification() : null), [me?.id]);
  const [role, setRole] = useState<Role | null>(null); const [v, set] = useState({ license_state: me?.state ?? 'MO', license_number: '', work_email: '', note: '' }); const f = useSubmit();
  if (ready && !me) return <Redirect href="/join" />;
  const r = role ?? (me && KINDS.includes(me.role) ? me.role : 'artist'); const gov = r === 'oversight'; const edu = r === 'educator';
  const submit = () => f.run(async () => {
    const d = { requested_role: r, license_state: v.license_state.trim().toUpperCase(), license_number: gov ? '' : v.license_number.trim(), work_email: gov ? v.work_email.trim().toLowerCase() : '', note: v.note.trim() };
    if (gov && !/^[^@\s]+@(([a-z0-9-]+\.)+gov|([a-z0-9-]+\.)*state\.[a-z]{2}\.us)$/.test(d.work_email)) throw new Error('Use your government email address, ending in .gov.');
    if (!gov && !STATES.includes(d.license_state)) throw new Error('Enter a two-letter state, such as MO.');
    if (!gov && !edu && !d.license_number) throw new Error('Add your license number.'); if (edu && d.note.length < 10) throw new Error('Tell us what you teach or supply, with a link.');
    await requestVerification(d); await q.reload();
  });
  return (
    <Screen><Loaded q={q}>{(last) => me?.verified ? <Empty title="You’re verified" body="Your badge appears beside your name." />
      : last?.status === 'pending' ? <Empty title="We have your request" body={last.requested_role === 'oversight' ? 'We’ll email your government address. Reply from there to confirm it’s you.' : 'We’ll compare your details with the state’s public license search.'} action={<Button kind="line" label="Back to account" onPress={() => router.replace('/account')} />} /> : <>
        <H1>Get verified</H1><P muted>A badge tells people your details were reviewed. It takes a license number or a government email. Never send a photo of your ID.</P>
        {last?.status === 'rejected' && <Note>We couldn’t confirm your last request. Check the details and try again.</Note>}
        <Chips wrap label="Verify as" value={r} onChange={setRole} options={KINDS.map((k) => [k, roleLabel(k)] as const)} />
        {gov ? <><Field label="Government email" autoCapitalize="none" keyboardType="email-address" maxLength={120} value={v.work_email} onChangeText={(work_email) => set({ ...v, work_email })} hint="We’ll write to it to confirm." /><Note>The badge identifies you. It doesn’t make this an official state channel, and reports made here are not state complaints.</Note></>
          : <><Field label={r === 'studio' ? 'Establishment license number' : edu ? 'License number (if you have one)' : 'License number'} maxLength={40} value={v.license_number} onChangeText={(license_number) => set({ ...v, license_number })} /><Field label="Licensing state" maxLength={2} autoCapitalize="characters" value={v.license_state} onChangeText={(license_state) => set({ ...v, license_state })} /></>}
        <Field label={edu ? 'What you teach or supply' : 'Anything else (optional)'} multiline maxLength={500} value={v.note} onChangeText={(note) => set({ ...v, note })} hint="For example, if the license is under a different name." />
        <ErrorText>{f.error}</ErrorText><Button label="Send for review" busy={f.busy} onPress={submit} /></>}</Loaded></Screen>
  );
}
