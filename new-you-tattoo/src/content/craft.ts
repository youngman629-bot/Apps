import type { Block } from './guide';
export type Tip = { id: string; title: string; summary: string; body: Block[] };
/** New You's own studio guidance. Technique is taught in person; these are notes to bring to the chair. */
export const TIPS: Tip[] = [
  { id: 'station', title: 'Set up and break down a station', summary: 'Same order, every time.', body: [
    { h: 'Set up' }, { ol: ['Review the signed forms and check ID first.', 'Wash your hands and glove up. Disinfect every surface and leave it wet for the full contact time on the label.', 'Change gloves. Cover the machine, cord, power supply, bottles, lamp handle and armrest.', 'Lay out everything you will need. Anything you forget means another glove change.', 'Pour ink into single-use caps. Record the brand, color and lot.', 'Open needles in front of the client and check the expiration date.'] },
    { h: 'While you work' }, { ul: ['Touching a phone, drawer, glasses or door handle means gloves off, wash, new gloves.', 'Torn glove? Stop and replace it immediately.'] },
    { h: 'Break down' }, { ol: ['Needles and cartridges go straight into the sharps container.', 'Discard ink, caps, covers and rinse cups. Bag waste by type.', 'Remove gloves, wash, and put on new ones. Disinfect everything again.', 'Finish the record: lots, notes and any problems.'] } ] },
  { id: 'lines', title: 'Fix a bad line', summary: 'Work out the cause before you go over it.', body: [
    { p: 'Change one thing at a time. If you change stretch, speed and voltage together, you learn nothing.' },
    { h: 'Wobbly' }, { p: 'Usually stretch or posture. Anchor your hand, stretch in two or three directions and pull from the arm rather than the fingers.' },
    { h: 'Blurry or spreading' }, { p: 'Likely too deep, or at too steep an angle. Stop. You cannot pull a blowout back out, and going over it makes it worse.' },
    { h: 'Light or broken' }, { p: 'Often too shallow, too fast for the machine, loose skin or a dry tip. Check the stretch first.' },
    { h: 'Skin looks chewed' }, { p: 'You have passed over it too many times. Leave it, let it heal and touch it up later.' },
    { note: 'Apprentices: your supervisor must be present for the whole procedure. Ask before the second pass.' } ] },
  { id: 'stencil', title: 'Get a stencil that lasts', summary: 'Most stencil problems start with the prep.', body: [
    { ol: ['Shave with a single-use razor, clean, and prep the skin with antiseptic.', 'Let the skin dry completely.', 'Place it with the client standing naturally. A design that fits lying down can twist when they stand.', 'Use a thin, even layer of transfer product. More is not better.', 'Press, hold, then peel slowly.', 'Get a clear yes on placement and spelling before you start. Then let it dry for as long as the product label says.', 'Work so your wiping hand moves away from the areas you have not done yet. Dab, don’t scrub.'] } ] },
  { id: 'portfolio', title: 'Build a portfolio mentors finish', summary: 'Finished work, clean lines, range.', body: [
    { ul: ['Lead with your best page and end with your second best.', 'Show 15 to 25 finished pieces. Cut anything you feel you have to explain.', 'Include flash sheets with solid black linework, controlled shading and limited color.', 'Show range: traditional, lettering, botanical, black and grey, plus one direction that is clearly yours.', 'Include a page that shows the sketch, the line drawing and the finished piece.', 'Credit references. Never present traced or AI-generated work as your drawing.', 'Do not include tattoos done at home. Unlicensed work on people is illegal in Missouri, and it tells a mentor you skip steps.'] } ] },
  { id: 'approach', title: 'Ask for an apprenticeship', summary: 'A message you can copy.', body: [
    { p: 'Learn whose work you are looking at, then be brief.' },
    { h: 'Copy this' }, { p: '“Hi [name], I’ve followed your [style] work, especially [specific piece]. I’ve been drawing for [time] and have a portfolio of [number] finished pieces. I understand Missouri requires registered supervision, at least 300 hours and 50 procedures, and I’m ready for the cleaning and repetition that come first. Are you considering an apprentice this year? I can bring my portfolio any time that suits you.”' },
    { h: 'Then' }, { ul: ['Follow up once, after a week or two.', 'If the answer is no, ask what they would want to see improved.', 'Bring your bloodborne pathogen, first aid and CPR certificates. You need them anyway.'] } ] },
  { id: 'consult', title: 'Run a consultation that books', summary: 'Seven questions, then a clear next step.', body: [
    { ol: ['What made you want this piece now?', 'Where is it going, and how large? Measure it there.', 'Which two or three references matter, and what do you like about each?', 'What is your must-have, and what is flexible?', 'Is this your first tattoo? Any past reactions, or trouble healing?', 'What is your budget, and do you have a date in mind?', 'Who else needs to see the design before you say yes?'] },
    { h: 'Close plainly' }, { p: '“Here’s what I recommend, how many sessions it will take and what it costs. To hold the date, the next step is a deposit. Would you like to book it?”' },
    { p: 'Put the deposit and refund terms in writing before you take any money.' } ] },
  { id: 'body', title: 'Protect your hands and back', summary: 'The career ends when the body does.', body: [
    { ul: ['Bring the client to you. Raise the table before you bend your neck.', 'Rest your forearm. Hold the machine only as tightly as control requires.', 'Look away and reset your posture every 20 to 30 minutes.', 'Break for real on long sessions: stand, drink water and eat.', 'Numbness, tingling or pain that lasts past the workday is worth a doctor’s visit, not a new grip.'] } ] },
];

export const NEEDLE_DIAMETERS: Record<string, string> = { '06': '0.20 mm', '08': '0.25 mm', '10': '0.30 mm', '12': '0.35 mm', '14': '0.40 mm' };
export const NEEDLE_GROUPS: Record<string, { name: string; use: string }> = {
  RL: { name: 'Round liner', use: 'Lines and fine detail. Needles are grouped tightly.' },
  RS: { name: 'Round shader', use: 'Small fills, soft shading and bolder lines. Looser than a liner.' },
  M1: { name: 'Magnum (stacked or weaved)', use: 'Color packing and shading over larger areas.' },
  M2: { name: 'Double-stack magnum', use: 'Dense fills. Needles sit closer together than in an M1.' },
  RM: { name: 'Curved magnum', use: 'Smooth shading and blends. Curved edges are gentler on skin.' },
  CM: { name: 'Curved magnum', use: 'Smooth shading and blends. Curved edges are gentler on skin.' },
  F: { name: 'Flat', use: 'Geometric shading and straight edges.' },
};
/** Reads codes such as 1207RL, 1015M1 or 0803RL. Returns null when the code is not in that format. */
export function readNeedle(code: string) {
  const m = code.toUpperCase().replace(/[\s#-]/g, '').match(/^(06|08|10|12|14)(\d{2})(RL|RS|M1|M2|RM|CM|F)$/);
  if (!m || Number(m[2]) === 0) return null;
  const count = Number(m[2]);
  return { diameter: NEEDLE_DIAMETERS[m[1]], gauge: `#${Number(m[1])}`, count, ...NEEDLE_GROUPS[m[3]] };
}

export type Checklist = { id: string; title: string; intro: string; source?: string; sections: { h: string; items: string[] }[] };
export const CHECKLISTS: Checklist[] = [
  { id: 'studio', title: 'Studio self-check', intro: 'A monthly walk-through based on the Missouri rules. Passing it is not a state inspection.', source: 'studio', sections: [
    { h: 'Front of house', items: ['Establishment license displayed', 'Each practitioner’s license displayed with a 2 × 2 photo less than 2 years old', 'Under-18 sign posted where clients see it', 'Walkways clear; no animals except service animals'] },
    { h: 'Work area', items: ['Floors smooth, nonporous, clean; no carpet', 'Walls washable and in good repair', 'Lighting works at every station', 'Privacy panel ready', 'No food, alcohol or smoking in the procedure area'] },
    { h: 'Sinks and restroom', items: ['Hot and cold water at every handwashing sink', 'Antibacterial soap in dispensers and single-service towels stocked', 'Sterilization sink used for nothing else', 'Covered waste bin in the restroom'] },
    { h: 'Sterilization and waste', items: ['Weekly spore tests on file from an independent lab', 'Sterilization log shows date, operator and indicator result', 'Packs dated, sealed and dry', 'Sharps containers approved and not overfilled', 'Medical waste pickup receipts on file'] },
    { h: 'Records', items: ['Copies of current practitioner licenses', 'Client records complete for the last 2 years', 'Pigment lot numbers recorded for every client', 'Building, fire and plumbing paperwork on hand', 'Apprentice affidavits filed, with copies kept'] },
  ] },
  { id: 'minor', title: 'Minor consent check', intro: 'For parents and artists to go through together. Work starts only if every line is true.', source: 'parents', sections: [
    { h: 'Parent or legal guardian', items: ['I am the parent or legal guardian', 'I am here in person', 'I showed a driver’s license or official photo ID', 'I read and signed the written consent in front of the artist or their employee', 'I heard the risks in person and received them in writing'] },
    { h: 'Artist', items: ['ID number recorded on the form', 'Health form completed for the minor', 'Skin is free of rash, lesions or infection', 'I signed and dated the forms', 'Written aftercare is ready to hand over'] },
  ] },
  { id: 'license', title: 'License application', intro: 'What an apprentice collects for a Missouri practitioner application.', source: 'routes', sections: [
    { h: 'Training', items: ['Supervision affidavit filed, and I have a copy', 'At least 300 documented hours', 'At least 50 completed procedures in each area', 'Supervisor certified my hours on the state form', 'Bloodborne pathogen certificate', 'First aid and CPR certificates'] },
    { h: 'Application', items: ['Application completed and notarized', 'Fee confirmed on the current form', 'Verifications requested from every place I have held a license', 'Copies of everything kept'] },
  ] },
];
