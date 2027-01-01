import { router, useLocalSearchParams } from 'expo-router';
import { getProfile } from '../../lib/api';
import { roleLabel } from '../../lib/types';
import { useLoad } from '../../lib/useLoad';
import { Safety } from '../../safety';
import { Empty, Gap, H1, Loaded, Note, P, Screen, Small } from '../../ui';
export default function Member() {
  const { id } = useLocalSearchParams<{ id: string }>(); const q = useLoad(() => getProfile(id), [id]);
  return <Screen><Loaded q={q}>{(p) => p ? <>
    <H1>{p.display_name}</H1><Small>{[roleLabel(p.role), [p.city, p.state].filter(Boolean).join(', ')].join(' · ')}</Small><Gap h={12} />
    {p.verified && <Note>{p.role === 'oversight' ? 'We confirmed this member’s government email address. They are not speaking for their agency here.' : 'Verified: we reviewed the details this member submitted.'}</Note>}
    {p.bio ? <P>{p.bio}</P> : <P muted>No bio yet.</P>}<Gap /><Safety type="profile" id={p.id} person={p} after={() => router.back()} />
  </> : <Empty title="Member not found" body="They may have closed their account." />}</Loaded></Screen>;
}
