import { router } from 'expo-router';
import { View } from 'react-native';
import { block } from './lib/api';
import { useSession } from './lib/session';
import type { Person, Target } from './lib/types';
import { confirm, say, TextLink } from './ui';
/** Report and Block, shown on everything a member can create. */
export function Safety({ type, id, person, after }: { type: Target; id: string; person: Person; after?: () => void }) {
  const { me } = useSession();
  if (me?.id === person.id) return null;
  const gate = (fn: () => void) => () => (me ? fn() : router.push('/join'));
  return (
    <View style={{ flexDirection: 'row', gap: 22 }}>
      <TextLink label="Report" onPress={gate(() => router.push({ pathname: '/report', params: { type, id } }))} />
      {!!person.id && <TextLink label="Block" onPress={gate(() => confirm(`Block ${person.display_name}?`, 'You won’t see what they post, and they can’t contact you or reply to you. You can undo this under Account.', 'Block', () => { block(person).then(() => { say('Blocked'); after?.(); }, (e: Error) => say('Couldn’t block', e.message)); }))} />}
    </View>
  );
}
