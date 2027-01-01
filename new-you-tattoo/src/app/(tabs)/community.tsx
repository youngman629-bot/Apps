import { router } from 'expo-router';
import { useState } from 'react';
import { listPosts, PAGE } from '../../lib/api';
import { ago } from '../../lib/dates';
import { useSession } from '../../lib/session';
import { CATEGORIES, type Category, type Post } from '../../lib/types';
import { useLoad } from '../../lib/useLoad';
import { Button, Chips, Empty, ErrorText, Loaded, Row, Screen, TextLink, useSubmit } from '../../ui';
type F = Category | 'all';
const filters = [['all', 'All'], ...Object.entries(CATEGORIES)] as [F, string][];
export default function Community() {
  const { me } = useSession(); const [cat, set] = useState<F>('all');
  const [pages, setPages] = useState<{ base?: Post[]; posts: Post[]; end: boolean }>({ posts: [], end: false }); const more = useSubmit();
  const c = cat === 'all' ? undefined : cat;
  const q = useLoad(() => listPosts(c), [cat, me?.id]);
  // Older pages belong to one first page; a refresh or new topic starts over.
  const { posts: older, end } = pages.base === q.data ? pages : { posts: [], end: false };
  return (
    <Screen onRefresh={q.reload} refreshing={q.loading && !!q.data}>
      <Button label="Start a discussion" onPress={() => router.push(me ? '/new-post' : '/join')} />
      <Chips label="Topic" value={cat} onChange={set} options={filters} />
      <Loaded q={q}>{(first) => {
        const posts = [...first, ...older];
        if (!posts.length) return <Empty title="Nothing here yet" body="Ask the first question." />;
        return <>{posts.map((p) => <Row key={p.id} title={p.title} meta={CATEGORIES[p.category]} sub={`${p.author.display_name} · ${ago(p.created_at)} · ${p.reply_count} ${p.reply_count === 1 ? 'reply' : 'replies'}`} href={`/post/${p.id}`} />)}
          {first.length === PAGE && !end && <Button kind="line" label="Show older" busy={more.busy} onPress={() => more.run(async () => { const next = await listPosts(c, posts.at(-1)!.created_at); setPages({ base: first, posts: [...older, ...next], end: next.length < PAGE }); })} />}<ErrorText>{more.error}</ErrorText></>;
      }}</Loaded>
      <TextLink label="Community rules" onPress={() => router.push('/rules')} />
    </Screen>
  );
}
