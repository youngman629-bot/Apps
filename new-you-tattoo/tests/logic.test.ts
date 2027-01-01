import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CHECKLISTS, readNeedle, TIPS } from '../src/content/craft';
import { ARTICLES, GROUPS, nextRenewal } from '../src/content/guide';
import { STARTER_VIDEOS } from '../src/content/videos';
import { addBusinessDays, ageOn, iso, parseUS } from '../src/lib/dates';
import { progress, toCsv } from '../src/lib/progress';
const at = (s: string) => parseUS(s)!;
test('renewal is always the next June 30 of an odd year', () => {
  assert.equal(iso(nextRenewal(at('01/01/2027'))), '2027-06-30'); assert.equal(iso(nextRenewal(at('06/30/2027'))), '2027-06-30');
  assert.equal(iso(nextRenewal(at('07/01/2027'))), '2029-06-30'); assert.equal(iso(nextRenewal(at('12/31/2028'))), '2029-06-30');
});
test('business days skip weekends', () => {
  assert.equal(iso(addBusinessDays(at('01/04/2027'), 10)), '2027-01-18'); // Monday
  assert.equal(iso(addBusinessDays(at('01/09/2027'), 1)), '2027-01-11'); // Saturday
});
test('dates are strict and age turns over on the birthday', () => {
  assert.equal(parseUS('02/30/2020'), null); assert.equal(parseUS('2020-01-01'), null);
  assert.equal(ageOn(at('01/02/2009'), at('01/01/2027')), 17); assert.equal(ageOn(at('01/01/2009'), at('01/01/2027')), 18);
});
test('progress counts one area at a time', () => {
  const e = { day: '2027-01-01', supervisor: '', notes: '' };
  assert.deepEqual(progress([{ ...e, id: '1', discipline: 'tattoo', hours: 2.5, procedures: 1 }, { ...e, id: '2', discipline: 'piercing', hours: 4, procedures: 3 }], 'tattoo'), { hours: 2.5, procedures: 1, entries: 1 });
});
test('csv escapes quotes, commas and formulas', () => {
  const out = toCsv([{ id: '1', day: '2027-01-01', discipline: 'tattoo', hours: 1, procedures: 0, supervisor: 'A, "B"', notes: '=HYPERLINK(1)' }]);
  assert.match(out, /"A, ""B""",'=HYPERLINK\(1\)$/);
});
test('needle codes', () => {
  assert.equal(readNeedle('1207rl')?.diameter, '0.35 mm'); assert.equal(readNeedle('#10 15 M1')?.count, 15);
  assert.equal(readNeedle('9999ZZ'), null); assert.equal(readNeedle('1200RL'), null);
});
test('content is complete and every link target exists', () => {
  const ids = new Set(ARTICLES.map((a) => a.id)); assert.equal(ids.size, ARTICLES.length); assert.equal(new Set(TIPS.map((t) => t.id)).size, TIPS.length);
  for (const a of ARTICLES) { assert.ok(GROUPS.includes(a.group), a.id); assert.ok(a.sources.length, a.id); for (const s of a.sources) assert.match(s.url, /^https:\/\/([a-z]+\.)*(mo\.gov|fda\.gov|aad\.org)\//); }
  for (const c of CHECKLISTS) assert.ok(!c.source || ids.has(c.source), c.id);
  assert.equal(new Set(STARTER_VIDEOS.map((v) => v.url)).size, STARTER_VIDEOS.length);
});
