import { router } from 'expo-router';
import { Tabs } from 'expo-router/js-tabs';
import { Platform, Pressable } from 'react-native';
import { useSession } from '../../lib/session';
import { C, F, Icon, type IconName } from '../../ui';
function AccountButton() {
  const { me } = useSession();
  return <Pressable accessibilityRole="button" accessibilityLabel={me ? 'Account' : 'Join or sign in'} onPress={() => router.push(me ? '/account' : '/join')} style={{ width: 48, height: 48, alignItems: 'center', justifyContent: 'center', marginRight: 8 }}><Icon name={me ? 'person-circle' : 'person-circle-outline'} size={28} /></Pressable>;
}
const tab = (title: string, icon: string) => ({ title, tabBarIcon: ({ color, focused }: { color: unknown; focused: boolean }) => <Icon name={(focused ? icon : `${icon}-outline`) as IconName} size={23} color={color as string} /> });
export default function Layout() {
  return (
    <Tabs screenOptions={{ headerRight: () => <AccountButton />, headerStyle: { backgroundColor: C.ink }, headerShadowVisible: false, headerTitleStyle: { fontFamily: F.display, fontSize: 22, color: C.bone }, headerTitleAlign: 'left', tabBarActiveTintColor: C.gold, tabBarInactiveTintColor: C.muted, tabBarStyle: { backgroundColor: C.ink, borderTopColor: C.line, ...(Platform.OS === 'web' && { height: 62 }) }, tabBarLabelStyle: { fontFamily: F.bold, fontSize: 11, lineHeight: 15 } }}>
      <Tabs.Screen name="index" options={{ ...tab('Home', 'home'), headerTitle: '' }} />
      <Tabs.Screen name="guide" options={tab('Guide', 'book')} />
      <Tabs.Screen name="mentors" options={tab('Mentors', 'people')} />
      <Tabs.Screen name="community" options={tab('Community', 'chatbubbles')} />
      <Tabs.Screen name="learn" options={tab('Learn', 'play-circle')} />
    </Tabs>
  );
}
