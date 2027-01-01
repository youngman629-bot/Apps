import { LEGAL_UPDATED, RULES } from '../content/legal';
import { Blocks, H1, Screen, Small } from '../ui';
export default function Page() { return <Screen><H1>Community rules</H1><Small>{`Updated ${LEGAL_UPDATED}\n`}</Small><Blocks items={RULES} /></Screen>; }
