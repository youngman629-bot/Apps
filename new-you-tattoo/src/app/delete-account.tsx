import { router } from 'expo-router';
import { useState } from 'react';
import { deleteAccount } from '../lib/api';
import { SUPPORT_EMAIL } from '../lib/config';
import { useSession } from '../lib/session';
import { Blocks, Button, ErrorText, Field, H1, P, Screen, say, useSubmit } from '../ui';
export default function DeleteAccount() {
  const { me, refresh } = useSession(); const [word, set] = useState(''); const f = useSubmit();
  return (
    <Screen>
      <H1>Delete your account</H1>
      <Blocks items={[{ p: 'Deleting your New You Tattoo account is immediate and can’t be undone.' }, { h: 'What is removed' }, { ul: ['Your email address and sign-in.', 'Your profile, posts and replies, including replies others left on your posts.', 'Your mentor listing, introductions and verification requests.', 'Your practice log. Share a copy first if you need it.'] }, { h: 'What is kept' }, { ul: ['Reports you made, without your name.', 'Encrypted backups, for up to 30 days.'] }]} />
      {me ? <><Field label="Type DELETE to confirm" autoCapitalize="characters" autoCorrect={false} value={word} onChangeText={set} /><ErrorText>{f.error}</ErrorText>
        <Button kind="danger" label="Delete my account" busy={f.busy} disabled={word.trim().toUpperCase() !== 'DELETE'} onPress={() => f.run(async () => { await deleteAccount(); await refresh(); router.replace('/'); say('Your account has been deleted'); })} /></>
        : <><Button label="Sign in to delete your account" onPress={() => router.push('/join')} /><P muted>{`\nCan’t sign in? Email ${SUPPORT_EMAIL} from the address on your account.`}</P></>}
    </Screen>
  );
}
