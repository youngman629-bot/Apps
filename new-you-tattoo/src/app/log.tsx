import { router } from 'expo-router';
import { useState } from 'react';
import { Share, View } from 'react-native';
import { addLog, listLogs, removeLog } from '../lib/api';
import { iso, parseUS, showUS, today } from '../lib/dates';
import { progress, REQUIRED, toCsv } from '../lib/progress';
import { useSession } from '../lib/session';
import type { Discipline, LogEntry } from '../lib/types';
import { useLoad } from '../lib/useLoad';
import { Button, C, Chips, confirm, Empty, ErrorText, Field, H1, H2, Loaded, Note, P, Row, say, Screen, TextLink, useSubmit } from '../ui';
function Bar({ label, n, of }: { label: string; n: number; of: number }) {
  return <View accessible accessibilityRole="progressbar" accessibilityLabel={label} accessibilityValue={{ min: 0, max: of, now: Math.min(n, of) }} style={{ marginTop: 14, gap: 6 }}><P>{`${n} of ${of} ${label}`}</P><View style={{ height: 8, backgroundColor: C.line, borderRadius: 4, overflow: 'hidden' }}><View style={{ height: 8, width: `${Math.min(100, (n / of) * 100)}%`, backgroundColor: C.gold }} /></View></View>;
}
async function share(logs: LogEntry[]) {
  const message = toCsv(logs);
  try { await Share.share({ title: 'Practice log', message }); } catch (e) {
    if ((e as Error).name === 'AbortError') return;
    try { await navigator.clipboard.writeText(message); say('Copied', 'Paste it into a spreadsheet or email.'); } catch { say('Couldn’t share', 'Try again from the phone app.'); }
  }
}
export default function Log() {
  const { me } = useSession(); const [d, setD] = useState<Discipline>('tattoo'); const q = useLoad(async () => (me ? listLogs() : []), [me?.id]);
  const [v, set] = useState({ day: showUS(today()), hours: '', procedures: '', supervisor: '', notes: '' }); const f = useSubmit(); const on = (k: keyof typeof v) => (t: string) => set({ ...v, [k]: t });
  if (!me) return <Screen><Empty title="Track your way to a license" body="Log hours and procedures toward Missouri’s 300-hour, 50-procedure apprenticeship minimum. An account keeps your log safe if you lose your phone." action={<Button label="Join to start your log" onPress={() => router.push('/join')} />} /></Screen>;
  const add = () => f.run(async () => {
    const day = parseUS(v.day); const hours = v.hours.trim() ? Number(v.hours) : 0; const procedures = v.procedures.trim() ? Number(v.procedures) : 0;
    if (!day || iso(day) > today()) throw new Error('Enter a past date as MM/DD/YYYY.');
    if (!(hours >= 0 && hours <= 16)) throw new Error('Hours must be between 0 and 16 for one entry.');
    if (!Number.isInteger(procedures) || procedures < 0 || procedures > 30) throw new Error('Procedures must be a whole number from 0 to 30.');
    if (!hours && !procedures) throw new Error('Add hours or a completed procedure.');
    await addLog({ day: iso(day), discipline: d, hours: Math.round(hours * 100) / 100, procedures, supervisor: v.supervisor.trim(), notes: v.notes.trim() }); set({ ...v, hours: '', procedures: '', notes: '' }); await q.reload();
  });
  return (
    <Screen>
      <H1>Practice log</H1><Chips label="Area" value={d} onChange={setD} options={[['tattoo', 'Tattoo'], ['piercing', 'Piercing'], ['branding', 'Branding']]} />
      <Loaded q={q}>{(logs) => { const p = progress(logs, d); const mine = logs.filter((l) => l.discipline === d); return <>
        <Bar label="hours" n={p.hours} of={REQUIRED.hours} /><Bar label="procedures" n={p.procedures} of={REQUIRED.procedures} />
        <Note>This is your personal record. The state needs its own forms, certified by your supervisor. Have them check this log every week.</Note>
        <H2>Add an entry</H2>
        <Field label="Date" placeholder="MM/DD/YYYY" value={v.day} onChangeText={on('day')} maxLength={10} keyboardType="numbers-and-punctuation" /><Field label="Hours" value={v.hours} onChangeText={on('hours')} keyboardType="decimal-pad" maxLength={5} /><Field label="Completed procedures" value={v.procedures} onChangeText={on('procedures')} keyboardType="number-pad" maxLength={2} />
        <Field label="Supervisor present" value={v.supervisor} onChangeText={on('supervisor')} maxLength={80} /><Field label="What you worked on" value={v.notes} onChangeText={on('notes')} multiline maxLength={500} hint="Leave out client names and health details." />
        <ErrorText>{f.error}</ErrorText><Button label="Save entry" busy={f.busy} onPress={add} />
        <H2>Entries</H2>{mine.length ? mine.map((l) => <Row key={l.id} meta={showUS(l.day)} title={`${Number(l.hours)} hours · ${l.procedures} ${l.procedures === 1 ? 'procedure' : 'procedures'}`} sub={[l.supervisor && `With ${l.supervisor}`, l.notes].filter(Boolean).join(' · ')} right={<TextLink label="Delete" onPress={() => confirm('Delete this entry?', showUS(l.day), 'Delete', () => { removeLog(l.id).then(q.reload, (e: Error) => say('Couldn’t delete', e.message)); })} />} />) : <P muted>Nothing logged yet.</P>}
        {logs.length > 0 && <Button kind="line" label="Share log as a spreadsheet" onPress={() => void share(logs)} />}</>; }}</Loaded>
    </Screen>
  );
}
