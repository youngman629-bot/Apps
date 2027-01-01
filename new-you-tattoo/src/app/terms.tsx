import { LEGAL_UPDATED, TERMS } from '../content/legal';
import { Blocks, H1, Screen, Small } from '../ui';
export default function Page() { return <Screen><H1>Terms of use</H1><Small>{`Updated ${LEGAL_UPDATED}\n`}</Small><Blocks items={TERMS} /></Screen>; }
