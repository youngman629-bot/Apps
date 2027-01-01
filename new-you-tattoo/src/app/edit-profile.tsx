import { Redirect, router } from 'expo-router';
import { useState } from 'react';
import { saveProfile } from '../lib/api';
import { useSession } from '../lib/session';
import { type Profile, ROLES, type Role, STATES } from '../lib/types';
import { Button, Chips, ErrorText, Field, H2, Note, Screen, useSubmit } from '../ui';
export default function EditProfile() { const { me, ready } = useSession(); if (ready && !me) return <Redirect href="/join" />; return me && <Form me={me} />; }
function Form({ me }: { me: Profile }) {
  const { refresh } = useSession(); const f = useSubmit(); const [v, set] = useState({ display_name: me.display_name, role: me.role, state: me.state, city: me.city, bio: me.bio });
  return (
    <Screen>
      <Field label="Display name" maxLength={40} value={v.display_name} onChangeText={(display_name) => set({ ...v, display_name })} />
      <H2>I’m here as</H2>
      <Chips<Role> wrap label="Member type" value={v.role} onChange={(role) => set({ ...v, role })} options={ROLES.filter((r) => r.id !== 'oversight' || me.role === 'oversight').map((r) => [r.id, r.label] as const)} />
      {me.verified && (v.role !== me.role || v.display_name.trim() !== me.display_name) && <Note>Saving this clears your verified badge and hides any mentor listing until we review it again.</Note>}
      <Field label="City" maxLength={60} value={v.city} onChangeText={(city) => set({ ...v, city })} /><Field label="State" maxLength={2} autoCapitalize="characters" value={v.state} onChangeText={(state) => set({ ...v, state })} />
      <Field label="Bio" multiline maxLength={500} value={v.bio} onChangeText={(bio) => set({ ...v, bio })} hint="Public. Leave out your home address and other private details." />
      <ErrorText>{f.error}</ErrorText>
      <Button label="Save" busy={f.busy} onPress={() => f.run(async () => {
        const p = { ...v, display_name: v.display_name.trim(), state: v.state.trim().toUpperCase(), city: v.city.trim(), bio: v.bio.trim() };
        if (p.display_name.length < 2) throw new Error('Add a display name.'); if (!STATES.includes(p.state)) throw new Error('Enter a two-letter state, such as MO.');
        await saveProfile(p); await refresh(); router.back();
      })} />
    </Screen>
  );
}
