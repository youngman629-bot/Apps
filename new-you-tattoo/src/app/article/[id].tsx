import { router, useLocalSearchParams } from 'expo-router';
import { article, ARTICLES, VERIFIED_ON } from '../../content/guide';
import { useSession } from '../../lib/session';
import { Blocks, Empty, Gap, H1, H2, Icon, open, P, Row, Screen, Small, TextLink } from '../../ui';
export const generateStaticParams = () => ARTICLES.map(({ id }) => ({ id }));
const KIND = { law: 'Missouri law and rules', health: 'Federal and medical guidance', house: 'New You’s advice' };
export default function ArticleScreen() {
  const a = article(useLocalSearchParams<{ id: string }>().id); const { me } = useSession();
  if (!a) return <Screen><Empty title="Page not found" body="It may have moved. Search the guide for it." /></Screen>;
  return (
    <Screen>
      <Small>{`${KIND[a.kind]} · Checked ${VERIFIED_ON}`}</Small>
      <H1>{a.title}</H1><P muted>{a.summary}</P><Gap h={12} />
      <Blocks items={a.body} />
      <H2>Official sources</H2>
      {a.sources.map((s) => <Row key={s.url} title={s.label} onPress={() => open(s.url)} right={<Icon name="open-outline" size={18} />} />)}
      <Small>{'\n'}A plain-English summary, not legal advice. The official text controls. New You Tattoo is not a government agency.</Small>
      <TextLink label="Something wrong or out of date? Tell us" onPress={() => router.push(me ? { pathname: '/report', params: { type: 'guide', id: a.id } } : '/support')} />
    </Screen>
  );
}
