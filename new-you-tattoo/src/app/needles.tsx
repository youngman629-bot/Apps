import { useState } from 'react';
import { NEEDLE_DIAMETERS, NEEDLE_GROUPS, readNeedle } from '../content/craft';
import { C, Field, H1, H2, Note, P, Row, Screen, Small } from '../ui';
export default function Needles() {
  const [code, set] = useState('1207RL'); const n = readNeedle(code);
  return (
    <Screen>
      <H1>Needle decoder</H1><Field label="Code on the box" value={code} onChangeText={set} autoCapitalize="characters" autoCorrect={false} maxLength={10} />
      {n ? <><P>{`${n.count} needle${n.count === 1 ? '' : 's'}, ${n.diameter} thick (${n.gauge})`}</P><P>{n.name}</P><Small>{n.use}</Small></> : <P muted>Enter thickness, count and type, such as 1207RL, 1015M1 or 0803RL.</P>}
      <H2>Thickness</H2>{Object.entries(NEEDLE_DIAMETERS).map(([k, v]) => <Row key={k} title={`#${Number(k)}`} right={<Small color={C.bone}>{v}</Small>} />)}
      <H2>Types</H2>{Object.entries(NEEDLE_GROUPS).filter(([k]) => k !== 'CM').map(([k, v]) => <Row key={k} title={`${k === 'RM' ? 'RM or CM' : k}: ${v.name}`} sub={v.use} right={null} />)}
      <Note>Codes vary by brand. Trust the box, and check the sterilization and expiration dates before you open it.</Note>
    </Screen>
  );
}
