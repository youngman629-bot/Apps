import type { Discipline, LogEntry } from './types';
export const REQUIRED = { hours: 300, procedures: 50 };
/** Counts one discipline at a time. The rule is clear that procedures are per area; counting hours the same way is the cautious reading. */
export function progress(logs: LogEntry[], discipline: Discipline) {
  const mine = logs.filter((l) => l.discipline === discipline);
  const hours = Math.round(mine.reduce((t, l) => t + Number(l.hours), 0) * 100) / 100;
  return { hours, procedures: mine.reduce((t, l) => t + l.procedures, 0), entries: mine.length };
}
const cell = (v: string | number) => {
  let s = String(v);
  if (/^[=+\-@\t]/.test(s)) s = `'${s}`; // stop spreadsheets from running text as a formula
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};
export const toCsv = (logs: LogEntry[]) => ['Date,Area,Hours,Procedures,Supervisor,Notes',
  ...[...logs].sort((a, b) => a.day.localeCompare(b.day)).map((l) => [l.day, l.discipline, l.hours, l.procedures, l.supervisor, l.notes].map(cell).join(','))].join('\n');
