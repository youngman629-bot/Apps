import { change, load, uid, wipe } from './demo';
import { supabase as sb } from './supabase';
import type { Category, Intro, Listing, ListingInput, LogEntry, LogInput, Person, Post, Profile, QueueItem, Reply, SignUp, Target, Verification, VerificationInput, VideoRow } from './types';

const PERSON = 'id, display_name, role, verified';
const now = () => new Date().toISOString();

/** Turns backend errors into something a member can act on. */
function fail(e: { message: string; code?: string }): never {
  const m = e.message ?? '';
  if (/fetch|network|timed? ?out/i.test(m)) throw new Error('No connection. Check your internet and try again.');
  if (e.code === '23505') throw new Error('You already sent this.');
  if (e.code === '42501' || /row-level security|permission denied/i.test(m)) throw new Error('Your account can’t do that right now. If this seems wrong, contact support.');
  if (/invalid login/i.test(m)) throw new Error('That email and password don’t match.');
  if (/not confirmed/i.test(m)) throw new Error('CONFIRM');
  if (/already registered/i.test(m)) throw new Error('That email already has an account. Sign in instead.');
  if (/expired|invalid.*(otp|token)|token.*invalid/i.test(m)) throw new Error('That code is wrong or has expired. Request a new one.');
  if (e.code && /^(22|23)/.test(e.code)) throw new Error('Something in the form isn’t right. Check each field and try again.');
  throw new Error(m || 'Something went wrong. Try again.');
}
type Res<T> = { data: T; error: { message: string; code?: string } | null };
async function q<T>(p: PromiseLike<Res<unknown>>): Promise<T> { const { data, error } = await p; if (error) fail(error); return data as T; }
async function myId() { const { data } = await sb!.auth.getSession(); const id = data.session?.user.id; if (!id) throw new Error('Sign in to continue.'); return id; }
const me = (d: { me: Profile | null }) => { if (!d.me) throw new Error('Sign in to continue.'); return d.me; };
const asPerson = ({ id, display_name, role, verified }: Person): Person => ({ id, display_name, role, verified });

// ---------- account ----------
export async function currentProfile(): Promise<{ profile: Profile; email: string; staff: boolean } | null> {
  if (!sb) { const d = await load(); return d.me && { profile: d.me, email: d.email, staff: true }; }
  const { data } = await sb.auth.getSession(); const u = data.session?.user; if (!u) return null;
  const profile = await q<Profile | null>(sb.from('profiles').select(`${PERSON}, state, city, bio`).eq('id', u.id).maybeSingle());
  if (!profile) { await sb.auth.signOut({ scope: 'local' }); return null; }
  return { profile, email: u.email ?? '', staff: await q<boolean>(sb.rpc('is_staff')) };
}
/** Resolves to true when the account still needs its emailed code. */
export async function signUp(s: SignUp): Promise<boolean> {
  if (!sb) {
    await change((d) => { d.email = s.email; d.me = { id: 'me', display_name: s.display_name, role: s.role === 'oversight' ? 'member' : s.role, verified: false, state: s.state, city: '', bio: '' }; });
    return false;
  }
  const { data, error } = await sb.auth.signUp({ email: s.email, password: s.password, options: { data: { display_name: s.display_name, role: s.role, state: s.state, adult: 'true', agreed: 'true' } } });
  if (error) fail(error);
  if (data.user && data.user.identities?.length === 0) throw new Error('That email already has an account. Sign in instead.');
  return !data.session;
}
export async function signIn(email: string, password: string) {
  if (!sb) throw new Error('Preview has no saved accounts. Choose Join to try it.');
  await q(sb.auth.signInWithPassword({ email, password }));
}
export async function confirmCode(email: string, token: string, type: 'signup' | 'recovery') { if (sb) await q(sb.auth.verifyOtp({ email, token, type })); }
export async function resendCode(email: string, type: 'signup' | 'recovery') {
  if (sb) await q(type === 'signup' ? sb.auth.resend({ type: 'signup', email }) : sb.auth.resetPasswordForEmail(email));
}
export async function setPassword(password: string) { if (sb) await q(sb.auth.updateUser({ password })); }
export async function signOut() { if (sb) await sb.auth.signOut({ scope: 'local' }); else await change((d) => { d.me = null; }); }
export async function deleteAccount() {
  if (!sb) return wipe();
  await q(sb.rpc('delete_account')); await sb.auth.signOut({ scope: 'local' });
}
export async function saveProfile(p: Pick<Profile, 'display_name' | 'role' | 'state' | 'city' | 'bio'>) {
  if (!sb) return change((d) => { const m = me(d); if (m.role !== p.role || m.display_name !== p.display_name) m.verified = false; Object.assign(m, p); });
  await q(sb.from('profiles').update(p).eq('id', await myId()));
}
export async function getProfile(id: string): Promise<Profile | null> {
  if (!sb) {
    const d = await load(); if (d.me?.id === id) return d.me;
    const p = [...d.posts.map((x) => x.author), ...d.replies.map((x) => x.author), ...d.listings.map((x) => x.person)].find((x) => x.id === id);
    return p ? { ...p, state: 'MO', city: '', bio: 'Sample member shown in preview.' } : null;
  }
  return q(sb.from('profiles').select(`${PERSON}, state, city, bio`).eq('id', id).maybeSingle());
}

// ---------- verification ----------
export async function myVerification(): Promise<Verification | null> {
  if (!sb) return (await load()).verifications.at(-1) ?? null;
  return q(sb.from('verifications').select('*').eq('user_id', await myId()).order('created_at', { ascending: false }).limit(1).maybeSingle());
}
export async function requestVerification(v: VerificationInput) {
  if (!sb) return change((d) => { d.verifications.push({ ...v, id: uid(), user_id: me(d).id, status: 'pending', created_at: now(), person: asPerson(me(d)) }); });
  await q(sb.from('verifications').insert({ ...v, user_id: await myId() }));
}

// ---------- mentors ----------
const LISTING = `user_id, headline, about, disciplines, styles, expectations, studio, city, state, website, accepting, person:profiles!inner(${PERSON})`;
export async function listMentors(state?: string): Promise<Listing[]> {
  if (!sb) { const d = await load(); return d.listings.filter((l) => l.accepting && (!state || l.state === state) && !d.blocks.some((b) => b.id === l.user_id)); }
  let r = sb.from('mentor_listings').select(LISTING).eq('accepting', true).order('updated_at', { ascending: false }).limit(100);
  if (state) r = r.eq('state', state);
  return q(r);
}
export async function getListing(id: string): Promise<Listing | null> {
  if (!sb) return (await load()).listings.find((l) => l.user_id === id) ?? null;
  return q(sb.from('mentor_listings').select(LISTING).eq('user_id', id).maybeSingle());
}
export async function saveListing(l: ListingInput) {
  if (!sb) return change((d) => { const m = me(d); d.listings = [{ ...l, user_id: m.id, person: asPerson(m) }, ...d.listings.filter((x) => x.user_id !== m.id)]; });
  await q(sb.from('mentor_listings').upsert({ ...l, user_id: await myId() }));
}
export async function removeListing() {
  if (!sb) return change((d) => { d.listings = d.listings.filter((x) => x.user_id !== me(d).id); });
  await q(sb.from('mentor_listings').delete().eq('user_id', await myId()));
}
export async function sendIntro(mentor: Person, message: string, contact: string) {
  if (!sb) return change((d) => { const m = me(d); if (d.intros.some((i) => i.sender_id === m.id && i.mentor_id === mentor.id)) throw new Error('You already sent this.'); d.intros.unshift({ id: uid(), sender_id: m.id, mentor_id: mentor.id, message, contact, status: 'sent', reply: '', created_at: now(), sender: asPerson(m), mentor: asPerson(mentor) }); });
  await q(sb.from('intros').insert({ sender_id: await myId(), mentor_id: mentor.id, message, contact }));
}
export async function listIntros(): Promise<Intro[]> {
  if (!sb) return (await load()).intros;
  const rows = await q<(Omit<Intro, 'mentor'> & { listing: { person: Person } })[]>(sb.from('intros')
    .select(`id, sender_id, mentor_id, message, contact, status, reply, created_at, sender:profiles!intros_sender_id_fkey(${PERSON}), listing:mentor_listings(person:profiles(${PERSON}))`)
    .order('created_at', { ascending: false }));
  const gone: Person = { id: '', display_name: 'Former listing', role: 'member', verified: false };
  return rows.map(({ listing, ...r }) => ({ ...r, sender: r.sender ?? gone, mentor: listing?.person ?? gone }));
}
export async function answerIntro(id: string, status: 'accepted' | 'declined', reply: string) {
  if (!sb) return change((d) => { Object.assign(d.intros.find((i) => i.id === id)!, { status, reply }); });
  await q(sb.from('intros').update({ status, reply }).eq('id', id));
}

// ---------- community ----------
const POST = `id, category, title, body, created_at, author:profiles!inner(${PERSON}), replies(count)`;
type RawPost = Omit<Post, 'reply_count'> & { replies: { count: number }[] };
const toPost = ({ replies, ...p }: RawPost): Post => ({ ...p, reply_count: replies[0]?.count ?? 0 });
export const PAGE = 20;
export async function listPosts(category?: Category, before?: string): Promise<Post[]> {
  if (!sb) { const d = await load(); return before ? [] : d.posts.filter((p) => (!category || p.category === category) && !d.hidden.includes(p.id) && !d.blocks.some((b) => b.id === p.author.id)); }
  let r = sb.from('posts').select(POST).order('created_at', { ascending: false }).limit(PAGE);
  if (category) r = r.eq('category', category);
  if (before) r = r.lt('created_at', before);
  return (await q<RawPost[]>(r)).map(toPost);
}
export async function getPost(id: string): Promise<{ post: Post; replies: Reply[] } | null> {
  if (!sb) { const d = await load(); const post = d.posts.find((p) => p.id === id); return post ? { post, replies: d.replies.filter((r) => r.post_id === id && !d.blocks.some((b) => b.id === r.author.id)) } : null; }
  const [raw, replies] = await Promise.all([
    q<RawPost | null>(sb.from('posts').select(POST).eq('id', id).maybeSingle()),
    q<Reply[]>(sb.from('replies').select(`id, body, created_at, author:profiles!inner(${PERSON})`).eq('post_id', id).order('created_at').limit(200)),
  ]);
  return raw && { post: toPost(raw), replies };
}
export async function createPost(category: Category, title: string, body: string): Promise<string> {
  if (!sb) return change((d) => { const id = uid(); d.posts.unshift({ id, category, title, body, created_at: now(), author: asPerson(me(d)), reply_count: 0 }); return id; });
  return (await q<{ id: string }>(sb.from('posts').insert({ author_id: await myId(), category, title, body }).select('id').single())).id;
}
export async function createReply(post_id: string, body: string) {
  if (!sb) return change((d) => { d.replies.push({ id: uid(), post_id, body, created_at: now(), author: asPerson(me(d)) }); d.posts.find((p) => p.id === post_id)!.reply_count++; });
  await q(sb.from('replies').insert({ post_id, author_id: await myId(), body }));
}
export async function remove(kind: 'posts' | 'replies', id: string) {
  if (!sb) return change((d) => {
    const r = d.replies.find((x) => x.id === id);
    if (kind === 'replies' && r) { d.posts.find((p) => p.id === r.post_id)!.reply_count--; d.replies = d.replies.filter((x) => x.id !== id); }
    if (kind === 'posts') { d.posts = d.posts.filter((x) => x.id !== id); d.replies = d.replies.filter((x) => x.post_id !== id); }
  });
  await q(sb.from(kind).delete().eq('id', id));
}

// ---------- safety ----------
export async function report(target_type: Target, target_id: string, reason: string, details: string) {
  if (!sb) return change((d) => { me(d); d.queue.push({ id: uid(), target_type, target_id, reason, details, created_at: now(), excerpt: null, author_name: null }); });
  await q(sb.from('reports').insert({ reporter_id: await myId(), target_type, target_id, reason, details }));
}
export async function block(p: Person) {
  if (!sb) return change((d) => { me(d); if (!d.blocks.some((b) => b.id === p.id)) d.blocks.push(p); });
  const { error } = await sb.from('blocks').insert({ blocker_id: await myId(), blocked_id: p.id });
  if (error && error.code !== '23505') fail(error);
}
export async function unblock(id: string) {
  if (!sb) return change((d) => { d.blocks = d.blocks.filter((b) => b.id !== id); });
  await q(sb.from('blocks').delete().eq('blocker_id', await myId()).eq('blocked_id', id));
}
export async function listBlocks(): Promise<Person[]> {
  if (!sb) return (await load()).blocks;
  return (await q<{ person: Person | null }[]>(sb.from('blocks').select(`person:profiles!blocks_blocked_id_fkey(${PERSON})`))).flatMap((r) => r.person ?? []);
}

// ---------- staff ----------
export async function staffQueue(): Promise<{ reports: QueueItem[]; verifications: Verification[] }> {
  if (!sb) { const d = await load(); return { reports: d.queue, verifications: d.verifications.filter((v) => v.status === 'pending') }; }
  const [reports, verifications] = await Promise.all([
    q<QueueItem[]>(sb.rpc('report_queue')),
    q<Verification[]>(sb.from('verifications').select(`*, person:profiles(${PERSON})`).eq('status', 'pending').order('created_at')),
  ]);
  return { reports, verifications };
}
export async function resolveReport(r: QueueItem, action: 'dismiss' | 'remove' | 'suspend') {
  if (!sb) return change((d) => { d.queue = d.queue.filter((x) => x.id !== r.id); if (action !== 'dismiss') d.hidden.push(r.target_id); });
  await q(sb.rpc('resolve_report', { rid: r.id, action }));
}
export async function reviewVerification(id: string, approve: boolean) {
  if (!sb) return change((d) => { const v = d.verifications.find((x) => x.id === id)!; v.status = approve ? 'approved' : 'rejected'; if (approve && d.me) { d.me.role = v.requested_role; d.me.verified = true; } });
  await q(sb.rpc('review_verification', { vid: id, approve }));
}

// ---------- videos and practice log ----------
export async function listVideos(): Promise<VideoRow[]> {
  if (!sb) return (await load()).videos;
  return q(sb.from('videos').select('id, title, creator, url, topic, why').order('created_at', { ascending: false }).limit(200));
}
export async function addVideo(v: Omit<VideoRow, 'id'>) {
  if (!sb) return change((d) => { d.videos = [{ ...v, id: uid() }, ...d.videos]; });
  await q(sb.from('videos').insert(v));
}
export async function removeVideo(id: string) {
  if (!sb) return change((d) => { d.videos = d.videos.filter((v) => v.id !== id); });
  await q(sb.from('videos').delete().eq('id', id));
}
export async function listLogs(): Promise<LogEntry[]> {
  if (!sb) return (await load()).logs;
  return q(sb.from('practice_logs').select('id, day, discipline, hours, procedures, supervisor, notes').order('day', { ascending: false }).limit(1000));
}
export async function addLog(l: LogInput) {
  if (!sb) return change((d) => { me(d); d.logs = [{ ...l, id: uid() }, ...d.logs].sort((a, b) => b.day.localeCompare(a.day)); });
  await q(sb.from('practice_logs').insert({ ...l, user_id: await myId() }));
}
export async function removeLog(id: string) {
  if (!sb) return change((d) => { d.logs = d.logs.filter((l) => l.id !== id); });
  await q(sb.from('practice_logs').delete().eq('id', id));
}
