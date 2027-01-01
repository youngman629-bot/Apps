const pad = (n: number) => String(n).padStart(2, '0');
export const iso = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const today = () => iso(new Date());
/** Parses MM/DD/YYYY strictly, returning null for impossible dates such as 02/30. */
export function parseUS(s: string): Date | null {
  const m = s.trim().match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/);
  if (!m) return null;
  const d = new Date(+m[3], +m[1] - 1, +m[2]);
  return d.getMonth() === +m[1] - 1 && d.getDate() === +m[2] && d.getFullYear() === +m[3] ? d : null;
}
export const showUS = (isoDay: string) => { const [y, m, d] = isoDay.split('-'); return `${m}/${d}/${y}`; };
export const long = (d: Date) => d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
export function ageOn(birth: Date, now = new Date()) {
  const a = now.getFullYear() - birth.getFullYear();
  return now.getMonth() < birth.getMonth() || (now.getMonth() === birth.getMonth() && now.getDate() < birth.getDate()) ? a - 1 : a;
}
/** Counts Monday to Friday, starting the day after. Skips weekends only, so a holiday makes the true date later, never earlier. */
export function addBusinessDays(from: Date, n: number) {
  const d = new Date(from);
  while (n > 0) { d.setDate(d.getDate() + 1); if (d.getDay() % 6 !== 0) n--; }
  return d;
}
export const daysUntil = (d: Date, now = new Date()) => Math.ceil((d.getTime() - now.getTime()) / 864e5);
export function ago(isoTime: string, now = Date.now()) {
  const m = Math.max(0, Math.round((now - Date.parse(isoTime)) / 6e4));
  if (m < 1) return 'just now'; if (m < 60) return `${m}m ago`; if (m < 1440) return `${Math.floor(m / 60)}h ago`;
  if (m < 43200) return `${Math.floor(m / 1440)}d ago`;
  return new Date(isoTime).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}
