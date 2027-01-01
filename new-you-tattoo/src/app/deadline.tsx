import { router } from 'expo-router';
import { useState } from 'react';
import { addBusinessDays, long, parseUS, showUS, today } from '../lib/dates';
import { Field, H1, H2, Note, P, Screen, TextLink } from '../ui';
export default function Deadline() {
  const [day, set] = useState(showUS(today())); const d = parseUS(day);
  return (
    <Screen>
      <H1>Affidavit deadline</H1><P muted>In Missouri the supervising practitioner must file the affidavit within 10 business days of starting supervision.</P>
      <H2>When did supervision begin?</H2><Field label="Start date" placeholder="MM/DD/YYYY" value={day} onChangeText={set} maxLength={10} keyboardType="numbers-and-punctuation" />
      {d ? <><H2>File by</H2><P>{long(addBusinessDays(d, 10))}</P></> : <P muted>Enter the date as MM/DD/YYYY.</P>}
      <Note>This skips weekends but not state holidays, so it errs early. File on day one and keep a copy. The apprentice has the same 10 business days to notify the office in writing when supervision ends.</Note>
      <TextLink label="Read the apprenticeship rules" onPress={() => router.push('/article/apprenticeship')} />
    </Screen>
  );
}
