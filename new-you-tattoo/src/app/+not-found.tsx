import { router } from 'expo-router';
import { Button, Empty, Screen } from '../ui';
export default function NotFound() { return <Screen><Empty title="That page isn’t here" body="The link may be old." action={<Button label="Go home" onPress={() => router.replace('/')} />} /></Screen>; }
