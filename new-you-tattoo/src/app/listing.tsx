import { Redirect, router } from 'expo-router';
import { useState } from 'react';
import { getListing, removeListing, saveListing } from '../lib/api';
import { useSession } from '../lib/session';
import type { Discipline, ListingInput, Profile } from '../lib/types';
import { STATES } from '../lib/types';
import { useLoad } from '../lib/useLoad';
import { Button, Check, confirm, Empty, ErrorText, Field, H2, Loaded, P, Screen, useSubmit } from '../ui';
export default function ListingScreen() {
  const { me, ready } = useSession();
  if (ready && !me) return <Redirect href="/join" />;
  if (!me) return null;
  if (!me.verified || !['artist', 'mentor', 'studio'].includes(me.role)) return <Screen><Empty title="Verify your license first" body="Only verified artists, mentors and studios can list an apprentice seat. It protects apprentices, and it makes your listing worth answering." action={<Button label="Get verified" onPress={() => router.push('/verify')} />} /></Screen>;
  return <Mine me={me} />;
}
function Mine({ me }: { me: Profile }) {
  const q = useLoad(() => getListing(me.id), [me.id]);
  return <Screen><Loaded q={q}>{(l) => <Form key={l ? 'edit' : 'new'} me={me} start={l} />}</Loaded></Screen>;
}
function Form({ me, start }: { me: Profile; start: ListingInput | null }) {
  const [v, set] = useState<ListingInput>(() => start ? { headline: start.headline, about: start.about, disciplines: start.disciplines, styles: start.styles, expectations: start.expectations, studio: start.studio, city: start.city, state: start.state, website: start.website, accepting: start.accepting }
    : { headline: '', about: '', disciplines: ['tattoo'], styles: '', expectations: '', studio: '', city: me.city, state: me.state, website: '', accepting: true });
  const f = useSubmit(); const on = (k: keyof ListingInput) => (t: string) => set({ ...v, [k]: t });
  const save = () => f.run(async () => {
    const site = v.website.trim(); const website = site && !/^https?:\/\//i.test(site) ? `https://${site}` : site.replace(/^http:/i, 'https:');
    const c = { ...v, headline: v.headline.trim(), about: v.about.trim(), city: v.city.trim(), state: v.state.trim().toUpperCase(), website };
    if (c.headline.length < 10) throw new Error('Write a headline of 10 characters or more.');
    if (c.about.length < 40) throw new Error('Describe the apprenticeship in 40 characters or more.');
    if (!c.disciplines.length) throw new Error('Choose at least one area you teach.');
    if (c.city.length < 2 || !STATES.includes(c.state)) throw new Error('Add a city and a two-letter state.');
    await saveListing(c); router.replace(`/mentor/${me.id}`);
  });
  return <>
    <P muted>Say what the seat really involves. Specific listings get serious apprentices.</P><H2>The seat</H2>
    <Check label="Accepting apprentices now" value={v.accepting} onChange={(accepting) => set({ ...v, accepting })} />
    <Field label="Headline" maxLength={100} value={v.headline} onChangeText={on('headline')} placeholder="One apprentice seat, traditional and lettering" />
    <Field label="About the apprenticeship" multiline maxLength={2000} value={v.about} onChangeText={on('about')} hint="Structure, schedule, what the first months look like, and whether there is a cost." />
    {(['tattoo', 'piercing', 'branding'] as Discipline[]).map((d) => <Check key={d} label={`I teach ${d === 'tattoo' ? 'tattooing' : d}`} value={v.disciplines.includes(d)} onChange={(y) => set({ ...v, disciplines: y ? [...v.disciplines, d] : v.disciplines.filter((x) => x !== d) })} />)}
    <Field label="Styles" maxLength={200} value={v.styles} onChangeText={on('styles')} />
    <Field label="What you expect" multiline maxLength={1000} value={v.expectations} onChangeText={on('expectations')} />
    <H2>Where</H2>
    <Field label="Studio" maxLength={80} value={v.studio} onChangeText={on('studio')} /><Field label="City" maxLength={60} value={v.city} onChangeText={on('city')} />
    <Field label="State" maxLength={2} autoCapitalize="characters" value={v.state} onChangeText={on('state')} /><Field label="Website (optional)" maxLength={190} autoCapitalize="none" keyboardType="url" value={v.website} onChangeText={on('website')} />
    <ErrorText>{f.error}</ErrorText><Button label="Save listing" busy={f.busy} onPress={save} />
    {start && <Button kind="danger" label="Remove listing" onPress={() => confirm('Remove your listing?', 'Introductions you received through it will be deleted too.', 'Remove', () => void f.run(async () => { await removeListing(); router.replace('/mentors'); }))} />}
  </>;
}
