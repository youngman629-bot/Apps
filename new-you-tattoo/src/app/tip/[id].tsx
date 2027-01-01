import { useLocalSearchParams } from 'expo-router';
import { TIPS } from '../../content/craft';
import { Blocks, Empty, Gap, H1, P, Screen } from '../../ui';
export const generateStaticParams = () => TIPS.map(({ id }) => ({ id }));
export default function TipScreen() {
  const { id } = useLocalSearchParams<{ id: string }>(); const t = TIPS.find((x) => x.id === id);
  if (!t) return <Screen><Empty title="Page not found" body="Look for it under Learn." /></Screen>;
  return <Screen><H1>{t.title}</H1><P muted>{t.summary}</P><Gap h={12} /><Blocks items={t.body} /></Screen>;
}
