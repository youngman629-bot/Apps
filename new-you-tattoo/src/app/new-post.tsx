import { Redirect, router } from 'expo-router';
import { useState } from 'react';
import { createPost } from '../lib/api';
import { useSession } from '../lib/session';
import { CATEGORIES, type Category } from '../lib/types';
import { Button, Chips, ErrorText, Field, Screen, TextLink, useSubmit } from '../ui';
export default function NewPost() {
  const { me, ready } = useSession(); const [cat, setCat] = useState<Category>('apprenticeship'); const [title, setTitle] = useState(''); const [body, setBody] = useState(''); const f = useSubmit();
  if (ready && !me) return <Redirect href="/join" />;
  return (
    <Screen>
      <Chips wrap label="Topic" value={cat} onChange={setCat} options={Object.entries(CATEGORIES) as [Category, string][]} />
      <Field label="Title" maxLength={120} value={title} onChangeText={setTitle} placeholder="Ask one clear question" />
      <Field label="Details" multiline maxLength={5000} value={body} onChangeText={setBody} hint="Leave out client names, health details and ID numbers." />
      <ErrorText>{f.error}</ErrorText>
      <Button label="Post" busy={f.busy} disabled={title.trim().length < 5 || body.trim().length < 10} onPress={() => f.run(async () => { const id = await createPost(cat, title.trim(), body.trim()); router.replace(`/post/${id}`); })} />
      <TextLink label="Community rules" onPress={() => router.push('/rules')} />
    </Screen>
  );
}
