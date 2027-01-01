import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { report } from '../lib/api';
import type { Target } from '../lib/types';
import { Button, Chips, Empty, ErrorText, Field, H1, P, Screen, useSubmit } from '../ui';
const WHY = ['Harassment or hate', 'Sexual content', 'Child safety', 'Unlicensed or unsafe work', 'Scam or spam', 'Impersonation', 'Private information', 'Other'];
const FIX = ['Out of date', 'Incorrect', 'Broken link', 'Unclear'];
export default function Report() {
  const { type, id } = useLocalSearchParams<{ type: Target; id: string }>(); const guide = type === 'guide'; const opts = guide ? FIX : WHY;
  const [why, setWhy] = useState(opts[0]); const [details, setDetails] = useState(''); const [sent, setSent] = useState(false); const f = useSubmit();
  if (sent) return <Screen><Empty title="Thank you" body={guide ? 'We’ll check it against the official source.' : 'Our moderators aim to review reports within 24 hours. If someone is in danger, call 911.'} action={<Button label="Done" onPress={() => router.back()} />} /></Screen>;
  return (
    <Screen>
      <H1>{guide ? 'Suggest a correction' : 'What’s wrong?'}</H1>
      <P muted>{guide ? 'A link to the official source helps.' : 'Only our moderators see this. It is not a complaint to the state.'}</P>
      <Chips wrap label="Reason" value={why} onChange={setWhy} options={opts.map((o) => [o, o] as const)} />
      <Field label="Details (optional)" multiline maxLength={1000} value={details} onChangeText={setDetails} />
      <ErrorText>{f.error}</ErrorText>
      <Button label="Send" busy={f.busy} onPress={() => f.run(async () => { await report(type, id, why, details.trim()); setSent(true); })} />
    </Screen>
  );
}
