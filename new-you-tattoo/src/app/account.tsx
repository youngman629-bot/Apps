import { Redirect, router } from 'expo-router';
import { listBlocks, signOut, unblock } from '../lib/api';
import { useSession } from '../lib/session';
import { roleLabel } from '../lib/types';
import { useLoad } from '../lib/useLoad';
import { Button, Gap, H1, H2, Loaded, Note, P, Row, say, Screen, Small, TextLink } from '../ui';
export default function Account() {
  const { me, email, staff, ready, refresh } = useSession(); const blocks = useLoad(async () => (me ? listBlocks() : []), [me?.id]);
  if (ready && !me) return <Redirect href="/join" />;
  if (!me) return null;
  return (
    <Screen>
      <H1>{me.display_name}</H1><Small>{`${roleLabel(me.role)} · ${me.state} · ${email}`}</Small>
      {me.verified && <Note>Verified. Changing your name or member type clears the badge until we review it again.</Note>}<Gap h={8} />
      <Row icon="create-outline" title="Edit profile" href="/edit-profile" />
      {!me.verified && <Row icon="shield-checkmark-outline" title="Get verified" sub="Artists, mentors, studios, educators and state oversight" href="/verify" />}
      <Row icon="mail-outline" title="Introductions" sub="Messages with mentors and apprentices" href="/intros" />
      <Row icon="stopwatch-outline" title="Practice log" href="/log" />
      {['artist', 'mentor', 'studio'].includes(me.role) && <Row icon="megaphone-outline" title="Mentor listing" href="/listing" />}
      {staff && <Row icon="file-tray-full-outline" title="Review desk" sub="Reports, verifications and videos" href="/staff" />}
      <H2>Blocked members</H2>
      <Loaded q={blocks}>{(l) => l.length ? l.map((p) => <Row key={p.id} title={p.display_name} right={<TextLink label="Unblock" onPress={() => { unblock(p.id).then(blocks.reload, (e: Error) => say('Couldn’t unblock', e.message)); }} />} />) : <P muted>You haven’t blocked anyone.</P>}</Loaded>
      <H2>Help and legal</H2>
      <Row title="Help and contact" href="/support" /><Row title="Community rules" href="/rules" /><Row title="Privacy policy" href="/privacy" /><Row title="Terms of use" href="/terms" />
      <Gap /><Button kind="line" label="Sign out" onPress={() => { void signOut().then(async () => { await refresh(); router.replace('/'); }); }} />
      <Button kind="danger" label="Delete account" onPress={() => router.push('/delete-account')} />
    </Screen>
  );
}
