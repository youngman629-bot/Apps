import { useState } from 'react';
import { ARTICLES, GROUPS, VERIFIED_ON, type Article, type Block } from '../../content/guide';
import { CHECKLISTS } from '../../content/craft';
import { Empty, Field, H2, Note, Row, Screen, Small } from '../../ui';
const text = (b: Block) => ('ul' in b ? b.ul.join(' ') : 'ol' in b ? b.ol.join(' ') : Object.values(b).join(' '));
const index = new Map(ARTICLES.map((a) => [a.id, [a.title, a.summary, a.group, ...a.body.map(text)].join(' ').toLowerCase()]));
const find = (q: string): Article[] => { const w = q.toLowerCase().split(/\s+/).filter(Boolean); return ARTICLES.filter((a) => w.every((x) => index.get(a.id)!.includes(x))); };
export default function Guide() {
  const [q, set] = useState(''); const hits = find(q);
  return (
    <Screen>
      <Field label="Search the Missouri guide" placeholder="Try “hours”, “minor” or “spore test”" value={q} onChangeText={set} autoCorrect={false} returnKeyType="search" />
      {q.trim() ? (hits.length ? hits.map((a) => <Row key={a.id} title={a.title} sub={a.summary} meta={a.group} href={`/article/${a.id}`} />) : <Empty title="Nothing matches" body="Try one shorter word, or ask in the community." />) : <>
        <Small>{`Checked against the official sources on ${VERIFIED_ON}. Works offline.`}</Small>
        {GROUPS.map((g) => <Group key={g} g={g} />)}
        <H2>Checklists</H2>
        {CHECKLISTS.map((c) => <Row key={c.id} title={c.title} sub={c.intro} icon="checkbox-outline" href={`/checklist/${c.id}`} />)}
        <Note>New You Tattoo is a private business. This guide is not published or endorsed by the State of Missouri. Each page links to the official source.</Note>
      </>}
    </Screen>
  );
}
const Group = ({ g }: { g: string }) => <><H2>{g}</H2>{ARTICLES.filter((a) => a.group === g).map((a) => <Row key={a.id} title={a.title} sub={a.summary} href={`/article/${a.id}`} />)}</>;
