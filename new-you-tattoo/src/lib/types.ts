import type { VideoTopic } from '../content/videos';
export type Role = 'member' | 'apprentice' | 'artist' | 'mentor' | 'studio' | 'guardian' | 'educator' | 'oversight';
export type Category = 'apprenticeship' | 'technique' | 'missouri' | 'parents' | 'business' | 'gear' | 'local';
export type Discipline = 'tattoo' | 'piercing' | 'branding';
export type Target = 'post' | 'reply' | 'profile' | 'mentor' | 'intro' | 'guide' | 'video';
export type Person = { id: string; display_name: string; role: Role; verified: boolean };
export type Profile = Person & { state: string; city: string; bio: string };
export type Post = { id: string; category: Category; title: string; body: string; created_at: string; author: Person; reply_count: number };
export type Reply = { id: string; body: string; created_at: string; author: Person };
export type ListingInput = { headline: string; about: string; disciplines: Discipline[]; styles: string; expectations: string; studio: string; city: string; state: string; website: string; accepting: boolean };
export type Listing = ListingInput & { user_id: string; person: Person };
export type Intro = { id: string; sender_id: string; mentor_id: string; message: string; contact: string; status: 'sent' | 'accepted' | 'declined'; reply: string; created_at: string; sender: Person; mentor: Person };
export type LogInput = { day: string; discipline: Discipline; hours: number; procedures: number; supervisor: string; notes: string };
export type LogEntry = LogInput & { id: string };
export type Verification = { id: string; user_id: string; requested_role: Role; license_state: string; license_number: string; work_email: string; note: string; status: 'pending' | 'approved' | 'rejected'; created_at: string; person?: Person };
export type VerificationInput = Pick<Verification, 'requested_role' | 'license_state' | 'license_number' | 'work_email' | 'note'>;
export type QueueItem = { id: string; target_type: Target; target_id: string; reason: string; details: string; created_at: string; excerpt: string | null; author_name: string | null };
export type VideoRow = { id: string; title: string; creator: string; url: string; topic: VideoTopic; why: string };
export type SignUp = { email: string; password: string; display_name: string; role: Role; state: string };

export const ROLES: { id: Role; label: string; blurb: string; icon: string }[] = [
  { id: 'apprentice', label: 'Apprentice', blurb: 'Learning now, or looking for a mentor', icon: 'pencil-outline' },
  { id: 'artist', label: 'Artist or piercer', blurb: 'Licensed and working', icon: 'color-wand-outline' },
  { id: 'mentor', label: 'Mentor partner', blurb: 'Licensed and training apprentices', icon: 'people-outline' },
  { id: 'studio', label: 'Studio owner or manager', blurb: 'Running a licensed establishment', icon: 'storefront-outline' },
  { id: 'guardian', label: 'Parent or guardian', blurb: 'Supporting a young artist or client', icon: 'shield-checkmark-outline' },
  { id: 'educator', label: 'Educator or supplier', blurb: 'Teaching, safety training or supplies', icon: 'school-outline' },
  { id: 'oversight', label: 'State oversight', blurb: 'Regulators and inspectors, verified by government email', icon: 'business-outline' },
  { id: 'member', label: 'Client or enthusiast', blurb: 'Here to learn and follow along', icon: 'heart-outline' },
];
export const roleLabel = (r: Role) => ROLES.find((x) => x.id === r)!.label;
export const CATEGORIES: Record<Category, string> = {
  apprenticeship: 'Apprenticeship', technique: 'Technique', missouri: 'Missouri rules', parents: 'Parents', business: 'Business', gear: 'Tools and gear', local: 'Local scene',
};
export const STATES = 'AL AK AZ AR CA CO CT DE DC FL GA HI ID IL IN IA KS KY LA ME MD MA MI MN MS MO MT NE NV NH NJ NM NY NC ND OH OK OR PA RI SC SD TN TX UT VT VA WA WV WI WY'.split(' ');
