import type { Role } from '../lib/types';

export type Block = { h: string } | { p: string } | { ul: string[] } | { ol: string[] } | { note: string };
export type Source = { label: string; url: string };
export type Article = {
  id: string; group: string; title: string; summary: string;
  /** 'law' restates Missouri law or rule. 'health' restates federal or medical guidance. 'house' is New You's own advice. */
  kind: 'law' | 'health' | 'house';
  for: Role[]; body: Block[]; sources: Source[];
};

export const VERIFIED_ON = 'January 1, 2027';
/** Missouri licenses expire June 30 of odd-numbered years (20 CSR 2267-2.030). */
export const nextRenewal = (now = new Date()) => {
  let y = now.getFullYear(); if (y % 2 === 0) y += 1;
  const d = new Date(y, 5, 30, 23, 59, 59);
  return now > d ? new Date(y + 2, 5, 30, 23, 59, 59) : d;
};

const CH = (n: number): Source => ({ label: `20 CSR 2267, Chapter ${n} (Secretary of State)`, url: `https://www.sos.mo.gov/CMSImages/AdRules/csr/current/20csr/20c2267-${n}.pdf` });
const RS = (s: string): Source => ({ label: `Section ${s}, RSMo`, url: `https://revisor.mo.gov/main/OneSection.aspx?section=${s}` });
const OFFICE: Source = { label: 'Office of Tattooing, Body Piercing & Branding', url: 'https://pr.mo.gov/tattooing.asp' };
const FDA: Source = { label: 'FDA: Tattoos & Permanent Makeup Fact Sheet', url: 'https://www.fda.gov/cosmetics/cosmetic-products/tattoos-permanent-makeup-fact-sheet' };
const AAD_CARE: Source = { label: 'AAD: Caring for tattooed skin', url: 'https://www.aad.org/public/everyday-care/skin-care-basics/tattoos/caring-for-tattooed-skin' };
const AAD_RX: Source = { label: 'AAD: Tattoo skin reactions', url: 'https://www.aad.org/public/everyday-care/skin-care-basics/tattoos/tattoo-skin-reactions' };

export const GROUPS = ['Get licensed', 'Run a studio', 'Clients and consent', 'Parents and guardians', 'Inspections and complaints', 'Skin and ink safety'];

export const ARTICLES: Article[] = [
  {
    id: 'routes', group: 'Get licensed', kind: 'law', title: 'Three ways to get licensed', for: ['apprentice', 'member', 'educator', 'mentor', 'guardian'],
    summary: 'Apprenticeship, accredited school, or documented experience.',
    body: [
      { p: 'You need a state license to tattoo, pierce or brand in Missouri. Registered apprentices are the exception. Each practice area is licensed separately, and you qualify through one of three routes.' },
      { h: '1. Apprenticeship' }, { ul: ['At least 300 documented hours of practical experience.', 'At least 50 completed procedures in each area you apply for.', 'Supervised and certified by a practitioner licensed in that same area.'] },
      { h: '2. Accredited school' }, { ul: ['At least 300 documented hours at a school licensed or accredited by a state or federal agency.', 'Coursework covering sanitation, equipment handling, disease control, skin treatment or infections, design or artistry, and clinical practice.', 'At least 25 completed procedures in the area you apply for.', 'An official transcript, mailed to the division by the school.'] },
      { h: '3. Experience' }, { ul: ['At least 3 years of practice in the same area, within the last 7 years.', 'Proof such as employer or supervisor affidavits, W-2 or 1099 forms, or tax returns.'] },
      { h: 'Every route also needs' }, { ul: ['Bloodborne pathogen training.', 'First aid and CPR.', 'A notarized application with the fee.', 'License verification sent directly from every state or country where you hold, or ever held, a license in this field.'] },
      { note: 'An online course can teach you a lot. By itself it does not meet the apprenticeship route, which requires a licensed practitioner present for the entire procedure.' },
    ], sources: [CH(2), RS('324.522')],
  },
  {
    id: 'apprenticeship', group: 'Get licensed', kind: 'law', title: 'Apprenticeship rules for both sides', for: ['apprentice', 'mentor', 'artist', 'studio', 'guardian'],
    summary: 'The affidavit, the 10-day deadlines and who must be in the room.',
    body: [
      { h: 'What the mentor does' }, { ol: ['Holds a current license in the area being taught.', 'Registers the apprentice by filing an affidavit, on the state form, within 10 business days of starting supervision.', 'Is present for the entire procedure, every time.', 'Certifies the hours and procedures on the state forms.'] },
      { h: 'What the apprentice does' }, { ol: ['Confirms the affidavit was filed before working on skin, and keeps a copy.', 'Logs every hour and procedure. The minimum is 300 hours, including 50 completed procedures in each area you apply for.', 'Notifies the office in writing within 10 business days if the supervision ends.'] },
      { h: 'Who can supervise' }, { p: 'A licensed Missouri practitioner, a licensed Missouri professional whose scope includes the work, or a practitioner licensed in another state whose requirements are substantially equivalent to Missouri’s.' },
      { h: 'Age' }, { p: 'State law bars anyone under 18 from tattooing, branding or piercing another person. That includes apprentices.' },
      { note: 'The hours are a legal minimum for practical experience. They do not promise you are ready to work alone.' },
    ], sources: [CH(2), RS('324.520')],
  },
  {
    id: 'fees', group: 'Get licensed', kind: 'law', title: 'State fees', for: ['apprentice', 'artist', 'studio'],
    summary: 'What the state charges practitioners and establishments.',
    body: [
      { p: 'These are fees paid to the State of Missouri, not to New You Tattoo. They come from the published rule. Confirm them on the current form before you pay.' },
      { h: 'Practitioners' }, { ul: ['Application: $100', 'Renewal: $100', 'Combined application (more than one practice): $120', 'Combined renewal: $120'] },
      { h: 'Establishments' }, { ul: ['Application: $200', 'Renewal: $200', 'Combined application: $300', 'Combined renewal: $300', 'Temporary establishment, per event: $100'] },
      { h: 'Other' }, { ul: ['Duplicate license: $5', 'Returned check: $25', 'Temporary convention license for a practitioner: $50, set by statute'] },
    ], sources: [CH(2), RS('324.526'), OFFICE],
  },
  {
    id: 'renewal', group: 'Get licensed', kind: 'law', title: 'Renewing your license', for: ['artist', 'mentor', 'studio'],
    summary: 'Every practitioner and establishment license expires on the same day.',
    body: [
      { p: `Missouri renews practitioner and establishment licenses every two years. They all expire June 30 of odd-numbered years. The next date is June 30, ${nextRenewal().getFullYear()}.` },
      { ul: ['Renewals must be postmarked by the expiration date.', 'Not receiving a notice does not excuse a late renewal.', 'Once a license expires you may not perform any act that requires it.', 'The state accepting your payment does not mean the renewal is approved.', 'You can renew an expired license within 2 years. After that, a practitioner has to reapply under the rules then in effect.'] },
      { h: 'Do this now' }, { ol: ['Register for the state’s MOPRO online system, or log in. It needs the email address the office has on file for you.', 'Check that your legal name, mailing address and phone are current. You have 30 days to report a change.', 'Set your own reminder for May 1 of the renewal year.'] },
    ], sources: [CH(2), CH(1), OFFICE],
  },
  {
    id: 'moving', group: 'Get licensed', kind: 'law', title: 'Moving here or guest spotting', for: ['artist', 'studio', 'mentor'],
    summary: 'Reciprocity, conventions and temporary licenses.',
    body: [
      { h: 'Moving to Missouri' }, { p: 'You can apply by reciprocity if your state’s requirements are substantially equivalent. Send a notarized application and fee, a copy of your current license, a copy of that state’s tattoo rules, and a verification letter mailed by that state’s agency. If its requirements are lower than Missouri’s, you must meet Missouri’s.' },
      { h: 'Working a convention' }, { ul: ['The temporary practitioner license is only for artists entering Missouri to work a state or national convention.', 'Apply at least 2 days before the convention starts. The fee is $50.', 'It lasts up to 14 days and cannot be renewed.'] },
      { h: 'Guest spots' }, { p: 'The statute has no separate guest-spot license. Establishments may only allow licensed practitioners to work, so ask the office before you book a guest artist who has no Missouri license.' },
      { h: 'Running an event' }, { p: 'Temporary establishment applications are notarized and due at least 30 days before the event. The license covers up to 14 consecutive days, and an inspection happens immediately before you open.' },
    ], sources: [CH(2), CH(4), RS('324.526')],
  },
  {
    id: 'what-counts', group: 'Get licensed', kind: 'law', title: 'Cosmetic tattooing counts', for: ['artist', 'studio', 'educator', 'member'],
    summary: 'Permanent makeup, scar coverage and hand-poke need a license too.',
    body: [
      { p: 'Since August 28, 2023, Missouri’s definition of “tattoo” has covered more than traditional work. It includes:' },
      { ul: ['Pigment or ink placed under the skin with needles or blades, by hand or by machine.', 'Marks made on the face or body for cosmetic purposes.', 'Scar coverage and other corrective work.', 'Designs made by scarring, other than branding.'] },
      { p: 'The state says it cannot decide for you whether a particular service is tattooing. If yours is a close call, get legal advice in writing before you offer it.' },
      { h: 'Piercing' }, { p: 'Ear piercing is outside the state definition of body piercing. Piercing guns are prohibited on anything except ears.' },
    ], sources: [RS('324.520'), CH(5), OFFICE],
  },
  {
    id: 'studio', group: 'Run a studio', kind: 'law', title: 'What a studio needs to open', for: ['studio', 'artist', 'mentor', 'oversight'],
    summary: 'Inspection, walls, sinks, licenses on display.',
    body: [
      { p: 'The establishment needs its own license. The state inspects before issuing one. The application must be notarized.' },
      { h: 'The room' }, { ul: ['Smooth, washable, nonporous floors. No carpet where procedures happen.', 'Washable walls in good repair, and proper lighting.', 'A panel or barrier ready if a client asks for privacy. It is mandatory for work on the genital area.', 'If the building is also a home: floor-to-ceiling separation, solid doors and a direct outside entrance.', 'No animals except service animals.'] },
      { h: 'Water' }, { ul: ['A public toilet and handwashing facility.', 'A separate sink used only for sterilization purposes.', 'At least one more handwashing facility easily reached from the work area.', 'Hot and cold running water, antibacterial soap in a dispenser and single-service towels at every handwashing facility.'] },
      { h: 'On the wall' }, { ul: ['The establishment license.', 'Each practitioner’s license, with a 2 × 2 inch photo taken within the last 2 years beside it.', 'The under-18 sign required by rule.'] },
      { h: 'On file' }, { ul: ['A copy of each practitioner’s current license.', 'Client records for at least 2 years after the work is finished.', 'Sterilization and spore test records for at least 2 years.', 'Proof of compliance with building, fire and plumbing codes.'] },
      { note: 'City zoning, business licensing and fire rules are separate. Check them before you sign a lease.' },
    ], sources: [CH(3), CH(2)],
  },
  {
    id: 'sterilization', group: 'Run a studio', kind: 'law', title: 'Sterilization and waste', for: ['studio', 'artist', 'apprentice', 'mentor', 'oversight'],
    summary: 'Weekly spore tests, steam only, two years of records.',
    body: [
      { h: 'If you reuse anything' }, { ul: ['Clean it immediately after use, then soak it in enzyme cleaner and run it through an ultrasonic cleaner.', 'Package and date it, then sterilize it by steam autoclave. No other method is allowed.', 'Use heat-sensitive indicators in every batch.', 'Re-sterilize anything opened, damaged or wet.'] },
      { h: 'Spore testing' }, { ul: ['At least weekly, read by an independent lab.', 'A positive result means stop using the autoclave immediately and notify the office within 48 hours.'] },
      { h: 'Single use, always' }, { ul: ['Gloves, razors and stencils.', 'Ink caps. Never return leftover ink to a bottle.', 'Piercing needles: disposable, sterile, one patron.'] },
      { h: 'Waste' }, { p: 'Sharps go in an approved container. Anything that could release liquid blood goes in a marked red biohazard bag and to an approved medical waste facility.' },
      { p: 'The facility rule also says single-use items that touch body fluids go to an approved biohazard waste company. The practice rule allows ordinary disposal for waste that releases no liquid. Following the stricter one is the safer choice.' },
    ], sources: [CH(5), CH(3)],
  },
  {
    id: 'records', group: 'Clients and consent', kind: 'law', title: 'The paperwork for every client', for: ['artist', 'apprentice', 'studio', 'mentor', 'oversight'],
    summary: 'What to collect before the first line, every session.',
    body: [
      { p: 'The rule says to collect this in writing immediately before each procedure. A signed form from last year does not cover today.' },
      { h: 'Collect' }, { ul: ['Name, address, phone and date of birth.', 'Driver’s license or official photo ID number.', 'Signature.', 'A health form covering controlled medications, communicable and bloodborne disease, allergies, healing conditions such as diabetes, drug or alcohol use, jaundice in the last 12 months, blood thinners and immune-suppressing medication.'] },
      { h: 'Tell them, in person and in writing' }, { ul: ['The added danger with kidney or liver problems, diabetes, recent jaundice, blood thinners or immune-suppressing medication.', 'That the work is permanent, and removal may scar.'] },
      { h: 'You sign and record' }, { ul: ['Your signature and the date you reviewed the forms.', 'Your name and license number.', 'The lot number of each pigment used.', 'Any adverse effects or difficulties.'] },
      { h: 'Afterward' }, { p: 'Give verbal and written aftercare instructions. Keep the record at least 2 years after the work is complete.' },
      { h: 'Do not work on' }, { ul: ['Anyone who appears to be under the influence.', 'Skin with a rash, lesion, boil or infection in the area.'] },
      { note: 'Client forms hold health information and ID numbers. Lock them up, and never post them or enter them in this app.' },
    ], sources: [CH(5)],
  },
  {
    id: 'parents', group: 'Parents and guardians', kind: 'law', title: 'If your child wants a tattoo or piercing', for: ['guardian', 'artist', 'studio', 'mentor'],
    summary: 'Missouri allows it under 18 only with your written consent, signed in person.',
    body: [
      { h: 'What the law requires from you' }, { ol: ['Written informed consent before the work starts.', 'Your signature made in front of the artist or their employee. A note, text or phone call does not count.', 'Your driver’s license number or other official photo ID.'] },
      { p: 'Falsely claiming to be a child’s parent is a class B misdemeanor.' },
      { h: 'Expect some studios to refuse' }, { p: 'An artist may decline for any lawful reason, and many will not tattoo minors at all. The required wall sign says no one under 18 will be tattooed, even though the same rule allows it with consent. That contradiction is in the rule itself.' },
      { h: 'Ask before you sign' }, { ul: ['May I see the studio license, and the license of the person doing the work?', 'Is a registered apprentice doing this? Will the supervisor be in the room the whole time?', 'Are the needles new and sterile, and opened in front of us?', 'What are the written aftercare instructions, and who do I call if something looks wrong?'] },
      { h: 'Other states differ' }, { p: 'This page covers Missouri. Some states prohibit tattooing minors even with consent.' },
    ], sources: [RS('324.520'), CH(5)],
  },
  {
    id: 'choosing', group: 'Parents and guardians', kind: 'house', title: 'How to judge an apprenticeship', for: ['guardian', 'apprentice', 'member'],
    summary: 'Questions that separate real training from a fee.',
    body: [
      { p: 'This is our advice, not state law. A good mentor will welcome every one of these questions.' },
      { h: 'Ask for specifics' }, { ul: ['Your license number, so I can look it up with the state.', 'The date you will file the supervision affidavit, and a copy once it is filed.', 'A written agreement: total cost, schedule, what is included, refund terms and how either side can end it.', 'How you teach sanitation, and when an apprentice first works on real skin.', 'Who signs my hours, and how often.'] },
      { h: 'Walk away from' }, { ul: ['A promise of a license. Only the state issues one.', 'Pressure to pay before you have seen the agreement.', 'Online-only training described as meeting the apprenticeship route.', 'Tattooing people before the affidavit is filed, or while the mentor is out.', 'Hours signed that you did not work.'] },
      { h: 'For parents' }, { p: 'In Missouri no one under 18 may tattoo another person. A younger artist can still build drawing skill and a portfolio now.' },
    ], sources: [CH(2), OFFICE],
  },
  {
    id: 'inspections', group: 'Inspections and complaints', kind: 'law', title: 'How inspections work', for: ['studio', 'artist', 'oversight', 'mentor'],
    summary: 'Access, records and orders to correct.',
    body: [
      { ul: ['An identified state inspector may enter at any reasonable time.', 'They may examine client, supply and sterilization records, and copy them at the operator’s expense.', 'Practitioners must carry photo ID while working and show it when asked.', 'Problems come as a written order with a deadline. Missing the deadline is cause for discipline.', 'Refusing an inspection is itself grounds for discipline or denial.'] },
      { p: 'Run our studio self-check monthly. It follows the rule section by section.' },
    ], sources: [CH(6), CH(3), CH(5)],
  },
  {
    id: 'complaints', group: 'Inspections and complaints', kind: 'law', title: 'File or answer a complaint', for: ['member', 'guardian', 'artist', 'studio', 'oversight'],
    summary: 'Complaints go to the state in writing. This app cannot accept them.',
    body: [
      { h: 'To file' }, { ol: ['Write it down. Phone calls are not processed as complaints.', 'Include your name and address, who it concerns, what happened and when.', 'Send it to the Division of Professional Registration. The form is on the office’s website.'] },
      { p: 'The division acknowledges complaints in writing within 30 days and tells both sides the outcome.' },
      { h: 'If you receive one' }, { p: 'Respond in writing within 30 days of the division’s letter. Not responding is enough, on its own, for discipline. Consider speaking with a lawyer first.' },
      { h: 'Office of Tattooing, Body Piercing & Branding' }, { p: '3605 Missouri Boulevard, P.O. Box 1335, Jefferson City, MO 65102-1335\n573-526-8288 · tattoo@pr.mo.gov' },
      { note: 'Reporting a post in this app reaches our moderators only. It is not a complaint to the State of Missouri.' },
    ], sources: [CH(6), OFFICE],
  },
  {
    id: 'healing', group: 'Skin and ink safety', kind: 'health', title: 'Normal healing, or see a doctor?', for: ['member', 'guardian', 'artist', 'apprentice'],
    summary: 'Warning signs to know, from the American Academy of Dermatology.',
    body: [
      { p: 'Some redness and soreness right after a tattoo is normal. It should ease, not build.' },
      { h: 'See a doctor right away for' }, { ul: ['Redness that darkens or spreads.', 'Pain that gets worse.', 'Pus or open sores.', 'Fever or chills.'] },
      { h: 'Call 911 for' }, { ul: ['Trouble breathing, chest tightness or dizziness.'] },
      { h: 'Could be an ink reaction' }, { p: 'Itching, raised patches, bumps or blisters limited to one color, often red. It can appear right away or years later. See a dermatologist if it lasts more than a week or two.' },
      { h: 'Long-term care' }, { ul: ['Use a water-based lotion when the tattoo is dry. Petroleum-based products can make ink fade.', 'Once healed, use SPF 30 or higher outdoors and reapply at least every two hours.', 'Skip tanning beds. Avoid tattooing over moles, which makes skin cancer harder to spot.'] },
      { note: 'General information, not medical advice. Follow your doctor, and the written aftercare your artist gave you.' },
    ], sources: [AAD_RX, AAD_CARE],
  },
  {
    id: 'ink', group: 'Skin and ink safety', kind: 'health', title: 'Ink: what the FDA does and doesn’t do', for: ['artist', 'apprentice', 'studio', 'member', 'educator'],
    summary: 'No pigment is FDA-approved for injection into skin.',
    body: [
      { ul: ['The FDA treats tattoo ink as a cosmetic. It has not approved any color additive for injection into the skin.', '“FDA approved ink” on a label or website is a red flag.', 'Sealed ink can arrive contaminated. The FDA has issued warnings and recalls, and infections have happened even when the artist worked cleanly.'] },
      { h: 'In the studio' }, { ul: ['Buy from reputable manufacturers. Missouri requires it, and can ask for your sources.', 'Record the brand, color and lot number for every client.', 'Check the FDA recall list regularly and pull affected lots.', 'If a client reacts, tell them to see a doctor. Either of you can report it to the FDA.'] },
      { h: 'Worth telling clients' }, { ul: ['Blood and plasma donation rules can depend on where the tattoo was done. Ask the donation center.', 'Tell MRI staff about tattoos. Swelling or burning has been reported, rarely.', 'People prone to keloids are at risk of forming them from a tattoo.'] },
    ], sources: [FDA, CH(5)],
  },
];
export const article = (id: string) => ARTICLES.find((a) => a.id === id);
