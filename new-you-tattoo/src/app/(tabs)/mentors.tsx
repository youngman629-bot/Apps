import { router } from 'expo-router';
import { useState } from 'react';
import { listMentors } from '../../lib/api';
import { useSession } from '../../lib/session';
import { useLoad } from '../../lib/useLoad';
import { Button, Chips, Empty, Loaded, P, Row, Screen } from '../../ui';
export default function Mentors() {
  const { me } = useSession(); const home = me?.state ?? 'MO';
  const [where, set] = useState<'near' | 'all'>('near');
  const q = useLoad(() => listMentors(where === 'near' ? home : undefined), [where, home]);
  const canList = me && ['artist', 'mentor', 'studio'].includes(me.role);
  return (
    <Screen onRefresh={q.reload} refreshing={q.loading && !!q.data}>
      <P muted>Artists looking for apprentices. Every listing belongs to a member whose license details we reviewed. Look the license up yourself, too.</P>
      <Chips label="Location" value={where} onChange={set} options={[['near', home], ['all', 'All states']]} />
      <Loaded q={q}>{(l) => l.length ? l.map((m) => <Row key={m.user_id} title={m.headline} meta={`${m.city}, ${m.state}`} sub={[m.person.display_name, m.styles || m.disciplines.join(', ')].join(' · ')} href={`/mentor/${m.user_id}`} />)
        : <Empty title={where === 'near' ? `No open seats in ${home} yet` : 'No open seats yet'} body="Use the time to finish your portfolio and get your bloodborne pathogen, first aid and CPR certificates." action={<Button kind="line" label="Build a portfolio mentors finish" onPress={() => router.push('/tip/portfolio')} />} />}</Loaded>
      <Button kind="line" label={canList ? 'Manage your listing' : 'List an apprentice seat'} onPress={() => router.push(me ? '/listing' : '/join')} />
      <Button kind="line" label="How to judge an apprenticeship" onPress={() => router.push('/article/choosing')} />
    </Screen>
  );
}
