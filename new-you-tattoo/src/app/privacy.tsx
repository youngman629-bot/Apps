import { LEGAL_UPDATED, PRIVACY } from '../content/legal';
import { Blocks, H1, Screen, Small } from '../ui';
export default function Page() { return <Screen><H1>Privacy policy</H1><Small>{`Updated ${LEGAL_UPDATED}\n`}</Small><Blocks items={PRIVACY} /></Screen>; }
