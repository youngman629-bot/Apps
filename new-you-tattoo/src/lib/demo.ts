/**
 * Preview backend: sample people and posts kept on this device, used only when Supabase is not configured.
 * Everything here is labelled as a sample in the interface.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Intro, Listing, LogEntry, Person, Post, Profile, QueueItem, Reply, Verification, VideoRow } from './types';
import { STARTER_VIDEOS } from '../content/videos';
const ago = (h: number) => new Date(Date.now() - h * 36e5).toISOString();
const P = (id: string, n: string, role: Person['role'], verified = false): Person => ({ id, display_name: n, role, verified });
const mara = P('s1', 'Sample Mentor A', 'mentor', true), joel = P('s2', 'Sample Mentor B', 'mentor', true), ana = P('s3', 'Sample Apprentice', 'apprentice'), kim = P('s4', 'Sample Parent', 'guardian');
export type Db = {
  me: Profile | null; email: string; posts: Post[]; replies: (Reply & { post_id: string })[]; listings: Listing[]; intros: Intro[];
  logs: LogEntry[]; blocks: Person[]; queue: QueueItem[]; verifications: Verification[]; videos: VideoRow[]; hidden: string[];
};
const seed = (): Db => ({
  me: null, email: '', intros: [], logs: [], blocks: [], queue: [], verifications: [], videos: STARTER_VIDEOS, hidden: [],
  posts: [
    { id: 'p1', category: 'apprenticeship', title: 'How many flash sheets did you bring to your first meeting?', body: 'I have eight finished pages and a sketchbook. Do I wait until I have more, or go now and ask for feedback?', created_at: ago(5), author: ana, reply_count: 1 },
    { id: 'p2', category: 'parents', title: 'What should I ask before my 17-year-old gets a piercing?', body: 'I know I have to sign in person. What else do you wish parents asked before they said yes?', created_at: ago(27), author: kim, reply_count: 0 },
    { id: 'p3', category: 'technique', title: 'Stretching ribs on a side-lying client', body: 'Share your hand position for long vertical lines. I keep losing tension near the last third.', created_at: ago(50), author: joel, reply_count: 0 },
  ],
  replies: [{ id: 'r1', post_id: 'p1', body: 'Go now. Eight finished pages beat twenty unfinished ones, and the feedback will shape the next eight.', created_at: ago(3), author: mara }],
  listings: [
    { user_id: 's1', person: mara, headline: 'One apprentice seat, traditional and lettering', about: 'Sample listing. Floor work and sanitation first, drawing reviewed weekly, and skin only when your lines are ready.', disciplines: ['tattoo'], styles: 'American traditional, script', expectations: 'Finished portfolio, three days a week, current bloodborne pathogen certificate.', studio: 'Sample Studio', city: 'Kansas City', state: 'MO', website: '', accepting: true },
    { user_id: 's2', person: joel, headline: 'Learn black and grey with a small crew', about: 'Sample listing. A slow, structured apprenticeship with written goals each month and hours signed every week.', disciplines: ['tattoo', 'piercing'], styles: 'Black and grey, fine line', expectations: 'Reliable schedule and a drawing habit.', studio: 'Sample Studio', city: 'Springfield', state: 'MO', website: '', accepting: true },
  ],
});
let db: Db | null = null;
const KEY = 'nyt.preview.v1';
export async function load(): Promise<Db> {
  if (!db) { const raw = await AsyncStorage.getItem(KEY); db = raw ? (JSON.parse(raw) as Db) : seed(); }
  return db;
}
export async function change<T>(fn: (d: Db) => T): Promise<T> { const d = await load(); const out = fn(d); await AsyncStorage.setItem(KEY, JSON.stringify(d)); return out; }
export async function wipe() { db = null; await AsyncStorage.removeItem(KEY); }
export const uid = () => Math.random().toString(36).slice(2, 12);
