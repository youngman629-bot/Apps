import { Redirect, router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { confirmCode, resendCode, setPassword, signIn, signUp } from '../lib/api';
import { PREVIEW } from '../lib/config';
import { ageOn, parseUS } from '../lib/dates';
import { useSession } from '../lib/session';
import { type Role, ROLES, STATES } from '../lib/types';
import { Button, C, Check, ErrorText, F, Field, H1, Icon, type IconName, Note, P, Screen, say, Small, TextLink, useSubmit } from '../ui';
type Mode = 'role' | 'details' | 'signin' | 'forgot' | 'signup-code' | 'reset-code';
const emailOk = (e: string) => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e);
export default function Join() {
  const { me, refresh } = useSession(); const f = useSubmit();
  const [mode, setMode] = useState<Mode>('role'); const [role, setRole] = useState<Role>();
  const [v, set] = useState({ name: '', email: '', password: '', birth: '', state: 'MO', code: '' }); const [agreed, setAgreed] = useState(false);
  const on = (k: keyof typeof v) => (t: string) => set((x) => ({ ...x, [k]: t }));
  const go = (m: Mode) => { f.setError(''); set((x) => ({ ...x, code: '' })); setMode(m); };
  const email = v.email.trim().toLowerCase();
  const done = async () => { await refresh(); if (role === 'oversight') router.replace('/verify'); else router.replace('/'); };
  if (me && !f.busy && mode === 'role') return <Redirect href="/account" />;
  const Email = <Field label="Email" value={v.email} onChangeText={on('email')} autoCapitalize="none" autoComplete="email" keyboardType="email-address" textContentType="emailAddress" />;
  const NewPass = <Field label={mode === 'details' ? 'Password' : 'New password'} value={v.password} onChangeText={on('password')} secureTextEntry autoComplete="new-password" textContentType="newPassword" hint="At least 10 characters." />;

  if (mode === 'role') return (
    <Screen>
      <H1>Who’s joining?</H1><P muted>We’ll open with what matters to you. You can change this later.</P>
      <View accessibilityRole="radiogroup" style={{ marginTop: 12 }}>{ROLES.map((r) => (
        <Pressable key={r.id} accessibilityRole="radio" accessibilityState={{ checked: role === r.id }} accessibilityLabel={`${r.label}. ${r.blurb}`} onPress={() => setRole(r.id)} style={[s.role, role === r.id && { borderColor: C.gold, backgroundColor: C.panel }]}>
          <Icon name={r.icon as IconName} /><View style={{ flex: 1 }}><Text style={s.label}>{r.label}</Text><Small>{r.blurb}</Small></View>{role === r.id && <Icon name="checkmark" />}
        </Pressable>))}</View>
      <Button label="Continue" disabled={!role} onPress={() => go('details')} /><Button kind="line" label="I already have an account" onPress={() => go('signin')} />
    </Screen>);

  if (mode === 'details') {
    const submit = () => f.run(async () => {
      const d = parseUS(v.birth); const state = v.state.trim().toUpperCase();
      if (v.name.trim().length < 2) throw new Error('Add the name you want others to see.');
      if (!emailOk(email)) throw new Error('Check your email address.');
      if (v.password.length < 10) throw new Error('Use at least 10 characters for your password.');
      if (!STATES.includes(state)) throw new Error('Enter a two-letter state, such as MO.');
      if (!d || d > new Date() || d.getFullYear() < 1900) throw new Error('Enter your birth date as MM/DD/YYYY.');
      if (ageOn(d) < 18) throw new Error('Accounts are for people 18 and older. You can still use the whole guide, tips and videos without one.');
      const code = await signUp({ email, password: v.password, display_name: v.name.trim(), role: role!, state });
      if (code) go('signup-code'); else await done();
    });
    return (
      <Screen>
        <H1>Create your account</H1>
        {role === 'oversight' && <Note>You’ll start as a regular member. After you confirm a government email address, we add the State oversight badge. We never ask you to speak for your agency.</Note>}
        {PREVIEW && <Note>Preview: nothing leaves this device. Use any email address and password.</Note>}
        <Field label="Display name" hint="Public. Your real or studio name earns more trust." maxLength={40} value={v.name} onChangeText={on('name')} autoComplete="name" />
        {Email}{NewPass}
        <Field label="State" maxLength={2} autoCapitalize="characters" value={v.state} onChangeText={on('state')} />
        <Field label="Birth date" placeholder="MM/DD/YYYY" keyboardType="numbers-and-punctuation" maxLength={10} value={v.birth} onChangeText={on('birth')} hint="Checked on your device. We don’t receive or keep it." />
        <Check label="I agree to the terms of use, community rules and privacy policy" value={agreed} onChange={setAgreed}><P>I agree to the terms of use, community rules and privacy policy. No abusive or objectionable content is tolerated.</P></Check>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 20 }}><TextLink label="Terms" onPress={() => router.push('/terms')} /><TextLink label="Rules" onPress={() => router.push('/rules')} /><TextLink label="Privacy" onPress={() => router.push('/privacy')} /></View>
        <ErrorText>{f.error}</ErrorText><Button label="Create account" busy={f.busy} disabled={!agreed} onPress={submit} /><Button kind="line" label="Back" onPress={() => go('role')} />
      </Screen>);
  }
  if (mode === 'signin') return (
    <Screen>
      <H1>Welcome back</H1>{Email}<Field label="Password" value={v.password} onChangeText={on('password')} secureTextEntry autoComplete="current-password" textContentType="password" />
      <ErrorText>{f.error}</ErrorText>
      <Button label="Sign in" busy={f.busy} disabled={!emailOk(email) || !v.password} onPress={() => f.run(async () => {
        try { await signIn(email, v.password); } catch (e) { if ((e as Error).message !== 'CONFIRM') throw e; await resendCode(email, 'signup'); go('signup-code'); return; }
        await done();
      })} />
      <Button kind="line" label="Forgot password" onPress={() => go('forgot')} /><TextLink label="New here? Join" onPress={() => go('role')} />
    </Screen>);
  if (mode === 'forgot') return (
    <Screen><H1>Reset your password</H1><P muted>We’ll email you a code.</P>{Email}<ErrorText>{f.error}</ErrorText>
      <Button label="Email me a code" busy={f.busy} disabled={!emailOk(email)} onPress={() => f.run(async () => { await resendCode(email, 'recovery'); set((x) => ({ ...x, password: '' })); go('reset-code'); })} /><Button kind="line" label="Back" onPress={() => go('signin')} /></Screen>);
  const reset = mode === 'reset-code';
  return (
    <Screen>
      <H1>Check your email</H1><P muted>{reset ? `If ${email} has an account, a code is on its way.` : `We sent a code to ${email}.`}</P>
      <Field label="Code" value={v.code} onChangeText={on('code')} keyboardType="number-pad" autoComplete="one-time-code" textContentType="oneTimeCode" maxLength={10} />{reset && NewPass}
      <ErrorText>{f.error}</ErrorText>
      <Button label={reset ? 'Set new password' : 'Confirm'} busy={f.busy} disabled={v.code.trim().length < 6 || (reset && v.password.length < 10)} onPress={() => f.run(async () => { await confirmCode(email, v.code.trim(), reset ? 'recovery' : 'signup'); if (reset) await setPassword(v.password); await done(); })} />
      <Button kind="line" label="Send another code" disabled={f.busy} onPress={() => f.run(async () => { await resendCode(email, reset ? 'recovery' : 'signup'); say('Code sent'); })} />
    </Screen>);
}
const s = StyleSheet.create({
  role: { flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 66, paddingHorizontal: 12, paddingVertical: 12, borderWidth: 1, borderColor: 'transparent', borderBottomColor: C.line, borderRadius: 4 },
  label: { fontFamily: F.bold, fontSize: 16, color: C.bone },
});
