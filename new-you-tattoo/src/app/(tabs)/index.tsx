import { router, type Href } from 'expo-router';
import { Image, View } from 'react-native';
import { nextRenewal } from '../../content/guide';
import { PREVIEW } from '../../lib/config';
import { daysUntil } from '../../lib/dates';
import { useSession } from '../../lib/session';
import type { Role } from '../../lib/types';
import { Button, Gap, H1, H2, type IconName, Note, P, Row, Screen } from '../../ui';

type Step = { title: string; sub: string; icon: IconName; href: Href };
const S = {
  routes: { title: 'Three ways to get licensed', sub: 'Apprenticeship, school or experience', icon: 'map-outline', href: '/article/routes' },
  mentors: { title: 'Find a mentor', sub: 'Verified artists taking apprentices', icon: 'people-outline', href: '/mentors' },
  log: { title: 'Practice log', sub: 'Track your 300 hours and 50 procedures', icon: 'stopwatch-outline', href: '/log' },
  listing: { title: 'Open an apprentice seat', sub: 'Create or update your mentor listing', icon: 'megaphone-outline', href: '/listing' },
  deadline: { title: 'Affidavit deadline', sub: 'Count the 10 business days', icon: 'calendar-outline', href: '/deadline' },
  rules: { title: 'Apprenticeship rules', sub: 'What each side must do', icon: 'document-text-outline', href: '/article/apprenticeship' },
  check: { title: 'Studio self-check', sub: 'Walk your studio before an inspector does', icon: 'checkbox-outline', href: '/checklist/studio' },
  records: { title: 'Client paperwork', sub: 'What to collect before every session', icon: 'folder-open-outline', href: '/article/records' },
  parents: { title: 'Consent for a minor', sub: 'What you sign, and where', icon: 'shield-checkmark-outline', href: '/article/parents' },
  minor: { title: 'Minor consent check', sub: 'Go through it with the artist', icon: 'checkbox-outline', href: '/checklist/minor' },
  choosing: { title: 'Judge an apprenticeship', sub: 'Questions to ask before you pay', icon: 'help-buoy-outline', href: '/article/choosing' },
  inspect: { title: 'How inspections work', sub: 'Access, records and orders to correct', icon: 'clipboard-outline', href: '/article/inspections' },
  complaints: { title: 'Complaints', sub: 'How they are filed and answered', icon: 'mail-outline', href: '/article/complaints' },
  healing: { title: 'Healing, or see a doctor?', sub: 'Warning signs worth knowing', icon: 'medkit-outline', href: '/article/healing' },
  ink: { title: 'What’s in the ink', sub: 'What the FDA does and doesn’t do', icon: 'water-outline', href: '/article/ink' },
  talk: { title: 'Join the conversation', sub: 'Ask the community', icon: 'chatbubbles-outline', href: '/community' },
} satisfies Record<string, Step>;
const HOME: Record<Role, { head: string; steps: Step[] }> = {
  apprentice: { head: 'Your path to a license', steps: [S.log, S.mentors, S.rules, S.routes] },
  artist: { head: 'Keep your license and craft sharp', steps: [S.records, S.listing, S.ink, S.talk] },
  mentor: { head: 'Train the next artist properly', steps: [S.listing, S.rules, S.deadline, S.check] },
  studio: { head: 'Run a studio that’s always ready', steps: [S.check, S.records, S.inspect, S.listing] },
  guardian: { head: 'Know what you’re signing', steps: [S.parents, S.minor, S.choosing, S.healing] },
  educator: { head: 'Teach to the real standard', steps: [S.routes, S.rules, S.ink, S.talk] },
  oversight: { head: 'The rules, as artists see them', steps: [S.inspect, S.check, S.records, S.complaints] },
  member: { head: 'Start here', steps: [S.routes, S.mentors, S.parents, S.healing] },
};
export default function Home() {
  const { me } = useSession();
  const view = HOME[me?.role ?? 'member']; const due = nextRenewal(); const days = daysUntil(due);
  return (
    <Screen>
      <Image source={require('../../../assets/logo.png')} accessibilityLabel="New You Tattoo" resizeMode="contain" style={{ width: '100%', height: 190, marginBottom: 12 }} />
      {!me && <>
        <View style={{ alignItems: 'center' }}><H1>Learn it right. Do it legally.</H1></View>
        <P>Missouri’s tattoo rules in plain English, artists who are taking apprentices, and a community that takes the craft seriously.</P>
        <Gap h={8} /><Button label="Join New You Tattoo" onPress={() => router.push('/join')} />
      </>}
      {PREVIEW && <Note>Preview version. People, listings and posts marked “Sample” are examples saved on this device.</Note>}
      <H2>{me ? `${me.display_name}: ${view.head.charAt(0).toLowerCase()}${view.head.slice(1)}` : view.head}</H2>
      {view.steps.map((x) => <Row key={x.title} {...x} />)}
      {me && !['guardian', 'member'].includes(me.role) && me.state === 'MO' && <><H2>{`License renewal: ${days} days`}</H2><P muted>{`Missouri practitioner and establishment licenses expire June 30, ${due.getFullYear()}.`}</P><Row title="What to do before then" icon="alarm-outline" href="/article/renewal" /></>}
      {me && me.state !== 'MO' && <Note>{`The licensing guide covers Missouri. For ${me.state}, check with your state or local health department. Mentors, community, tips and videos work everywhere.`}</Note>}
    </Screen>
  );
}
