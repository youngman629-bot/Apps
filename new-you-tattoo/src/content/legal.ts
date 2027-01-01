import { OPERATOR, SUPPORT_EMAIL } from '../lib/config';
import type { Block } from './guide';
export const LEGAL_UPDATED = 'January 1, 2027';
const mail = SUPPORT_EMAIL;
export const PRIVACY: Block[] = [
  { p: `${OPERATOR} runs this app. This policy says what we collect, why, and how to delete it.` },
  { h: 'You can read without an account' }, { p: 'The Missouri guide, tips, tools, videos, mentor listings and public discussions are open to guests. Checklists are saved on your device only.' },
  { h: 'What we collect from members' }, { ul: ['Your email address, and a password stored in hashed form.', 'Your profile: display name, member type, state, and any city or bio you add.', 'What you post: discussions, replies, mentor listings and introductions.', 'Verification details you submit: license number or work email, and your note.', 'Your practice log, if you use it while signed in.', 'Reports you make and members you block.', 'Basic server logs, such as IP address and time, kept by our hosting provider for security.'] },
  { h: 'Your date of birth' }, { p: 'We ask for it at sign-up to confirm you are 18 or older. The check runs on your device. The date is not sent to us or stored.' },
  { h: 'Who sees what' }, { ul: ['Public: display name, member type, state, city, bio, verified badge, discussions, replies and mentor listings.', 'You and the other person: introductions, including the contact details you choose to include. Our moderators can read one if it is reported.', 'You and our review team: verification details.', 'Practice logs are not shown to other members. Our database administrators can technically access stored data, and do so only to run or secure the service.'] },
  { h: 'What we don’t do' }, { ul: ['We do not sell your information or show ads.', 'We do not use tracking software or track you across other apps.', 'We do not ask for your precise location, contacts, photos or microphone.', 'We do not share member data with the State of Missouri unless the law requires it.'] },
  { h: 'Service providers' }, { p: 'Supabase hosts our database and sign-in. Videos open on YouTube or Vimeo, under their own policies.' },
  { h: 'Keeping and deleting' }, { p: 'We keep your information while your account is open. You can delete your account in the app under Account, or on the web at /delete-account. That immediately removes your profile, posts, replies, listing, introductions, verification requests and practice log. Encrypted backups may hold copies for up to 30 days. Reports you made are kept without your name so moderators can finish reviewing them.' },
  { h: 'Age' }, { p: 'Accounts are for adults 18 and older. If you believe someone younger has an account, tell us and we will remove it.' },
  { h: 'Your choices' }, { p: `You can edit your profile at any time. To ask for a copy or correction of your data, email ${mail}.` },
  { h: 'Changes' }, { p: 'If we change this policy in a way that matters, we will say so in the app before it takes effect.' },
  { h: 'Contact' }, { p: mail },
];
export const TERMS: Block[] = [
  { p: `These terms are an agreement between you and ${OPERATOR}. By creating an account you accept them.` },
  { h: 'Who can join' }, { p: 'You must be 18 or older and give accurate information. One account per person. Keep your password private.' },
  { h: 'Information, not legal or medical advice' }, { p: 'The guide summarizes public rules and health guidance and links to the sources. Rules change. The official text controls, so check it before you act.' },
  { h: 'Not a government service' }, { p: `${OPERATOR} is a private business. This app is not run, approved or endorsed by the State of Missouri or any agency. Using it does not file anything with the state. A State oversight badge means we confirmed a member’s government email. It does not mean that person speaks for their agency.` },
  { h: 'Mentors and introductions' }, { p: 'A verified badge means we reviewed the license details a member gave us on a certain date. It is not a guarantee of quality, safety or current standing. Look up every license with the state yourself. Any agreement you make with a mentor or apprentice is between the two of you. Time logged here counts only if the state accepts it on its own forms.' },
  { h: 'Your content' }, { p: 'You own what you post. You allow us to display it in the app while it is posted. Post only what you have the right to share.' },
  { h: 'Community rules' }, { p: 'The community rules are part of these terms. There is no tolerance for objectionable content or abusive members. We may remove content, or suspend or close accounts that break the rules.' },
  { h: 'Ending your account' }, { p: 'You can delete your account at any time in the app.' },
  { h: 'Limits' }, { p: `The app is provided as is. To the extent the law allows, ${OPERATOR} is not liable for indirect losses, or for what other members do. Nothing here limits rights the law does not allow you to waive.` },
  { h: 'Governing law' }, { p: 'Missouri law applies, without regard to its conflict of law rules.' },
  { h: 'Contact' }, { p: mail },
];
export const RULES: Block[] = [
  { p: 'This is a working community. Talk to people the way you would in the studio, with clients listening.' },
  { h: 'Do' }, { ul: ['Share what you know, and say when you are not sure.', 'Critique the work, not the person.', 'Say so when you have something to sell or a stake in the answer.', 'Send medical problems to a doctor and legal questions to the source.'] },
  { h: 'Don’t' }, { ul: ['Harass, threaten, demean or use slurs.', 'Post sexual content, or any sexualized content involving minors.', 'Post a client’s information, or anyone’s private details.', 'Help unlicensed people tattoo others, or offer tattoos to minors without lawful consent.', 'Sell drugs, weapons or counterfeit supplies.', 'Impersonate an artist, studio, agency or inspector.', 'Post someone else’s art as yours, or spam.'] },
  { h: 'What happens' }, { ul: ['Every post, reply, listing, introduction and profile has a Report option. You can block any member.', 'Three separate reports hide a post until we review it.', 'We aim to review reports within 24 hours. We remove what breaks the rules and suspend members who abuse others.'] },
  { h: 'Urgent' }, { p: `If someone is in danger, call 911. To reach us: ${mail}.` },
];
