import { Linking } from 'react-native';
import { SUPPORT_EMAIL } from '../lib/config';
import { H1, Note, P, Row, Screen } from '../ui';
export default function Support() {
  return (
    <Screen>
      <H1>Help and contact</H1><P muted>We answer by email.</P>
      <Row icon="mail-outline" title={SUPPORT_EMAIL} sub="Questions, corrections, account trouble" onPress={() => void Linking.openURL(`mailto:${SUPPORT_EMAIL}`)} />
      <Row icon="lock-closed-outline" title="Privacy policy" href="/privacy" /><Row icon="people-outline" title="Community rules" href="/rules" /><Row icon="trash-outline" title="Delete your account" href="/delete-account" />
      <Row icon="business-outline" title="Contact the state licensing office" sub="Licenses, inspections and complaints" href="/article/complaints" />
      <Note>New You Tattoo is a private business, not a government agency. We can’t issue licenses or take complaints for the state.</Note>
    </Screen>
  );
}
