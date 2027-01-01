import AsyncStorage from '@react-native-async-storage/async-storage';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { CHECKLISTS } from '../../content/craft';
import { Button, Check, confirm, Empty, H1, H2, P, Screen, Small, TextLink } from '../../ui';
export const generateStaticParams = () => CHECKLISTS.map(({ id }) => ({ id }));
export default function ChecklistScreen() {
  const { id } = useLocalSearchParams<{ id: string }>(); const c = CHECKLISTS.find((x) => x.id === id);
  const key = `nyt.check.${id}`; const [done, set] = useState<string[]>([]);
  useEffect(() => { void AsyncStorage.getItem(key).then((v) => set(v ? (JSON.parse(v) as string[]) : [])); }, [key]);
  if (!c) return <Screen><Empty title="Checklist not found" body="Look for it under Guide." /></Screen>;
  const save = (next: string[]) => { set(next); void AsyncStorage.setItem(key, JSON.stringify(next)); };
  const all = c.sections.flatMap((s) => s.items); const n = all.filter((i) => done.includes(i)).length;
  return (
    <Screen>
      <H1>{c.title}</H1><P muted>{c.intro}</P><Small>{`\n${n} of ${all.length} done. Saved on this device only.`}</Small>
      {c.sections.map((s) => <Section key={s.h} s={s} done={done} toggle={(i) => save(done.includes(i) ? done.filter((x) => x !== i) : [...done, i])} />)}
      {c.source && <TextLink label="Read the rules behind this list" onPress={() => router.push(`/article/${c.source}`)} />}
      <Button kind="line" label="Clear and start over" disabled={!n} onPress={() => confirm('Clear this checklist?', 'Every tick will be removed.', 'Clear', () => save([]))} />
    </Screen>
  );
}
const Section = ({ s, done, toggle }: { s: { h: string; items: string[] }; done: string[]; toggle: (i: string) => void }) => <><H2>{s.h}</H2>{s.items.map((i) => <Check key={i} label={i} value={done.includes(i)} onChange={() => toggle(i)} />)}</>;
