import { Ionicons } from '@expo/vector-icons';
import { Link, router, type Href } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { type ComponentProps, type ReactNode, useState } from 'react';
import { ActivityIndicator, Alert, KeyboardAvoidingView, Platform, Pressable, RefreshControl, ScrollView, StyleSheet, Text, TextInput, type TextInputProps, View } from 'react-native';
import type { Block } from './content/guide';
import { roleLabel, type Person } from './lib/types';

export const C = { ink: '#0D0D0D', panel: '#181613', line: '#332D22', bone: '#F5F0E8', muted: '#B8AE9D', gold: '#DDA94B', teal: '#3FC1B6', red: '#F0897B' };
export const F = { display: 'Marcellus_400Regular', body: 'LibreFranklin_400Regular', bold: 'LibreFranklin_600SemiBold' };
export type IconName = ComponentProps<typeof Ionicons>['name'];
export const Icon = ({ name, size = 22, color = C.gold }: { name: IconName; size?: number; color?: string }) => <Ionicons name={name} size={size} color={color} accessibilityElementsHidden importantForAccessibility="no" />;

export const H1 = ({ children }: { children: ReactNode }) => <Text accessibilityRole="header" style={s.h1}>{children}</Text>;
export const H2 = ({ children }: { children: ReactNode }) => <Text accessibilityRole="header" style={s.h2}>{children}</Text>;
export const P = ({ children, muted }: { children: ReactNode; muted?: boolean }) => <Text style={[s.p, muted && { color: C.muted }]}>{children}</Text>;
export const Small = ({ children, color = C.muted }: { children: ReactNode; color?: string }) => <Text style={[s.small, { color }]}>{children}</Text>;
export const Gap = ({ h = 16 }: { h?: number }) => <View style={{ height: h }} />;

export function Screen({ children, onRefresh, refreshing = false, footer }: { children: ReactNode; onRefresh?: () => void; refreshing?: boolean; footer?: ReactNode }) {
  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: C.ink }} behavior={Platform.OS === 'ios' ? 'padding' : undefined} keyboardVerticalOffset={90}>
      <ScrollView contentContainerStyle={s.screen} keyboardShouldPersistTaps="handled"
        refreshControl={onRefresh ? <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={C.gold} /> : undefined}>
        <View style={s.column}>{children}</View>
      </ScrollView>
      {footer}
    </KeyboardAvoidingView>
  );
}
export function Button({ label, onPress, kind = 'gold', busy, disabled }: { label: string; onPress: () => void; kind?: 'gold' | 'line' | 'danger'; busy?: boolean; disabled?: boolean }) {
  const off = busy || disabled; const color = kind === 'gold' ? C.ink : kind === 'danger' ? C.red : C.bone;
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ disabled: !!off, busy: !!busy }} disabled={off} onPress={onPress}
      style={({ pressed }) => [s.button, kind === 'gold' ? { backgroundColor: C.gold, borderColor: C.gold } : kind === 'danger' && { borderColor: C.red }, (pressed || off) && { opacity: 0.55 }]}>
      {busy ? <ActivityIndicator color={color} /> : <Text style={[s.buttonText, { color }]}>{label}</Text>}
    </Pressable>
  );
}
export function Row({ title, sub, meta, icon, href, onPress, right }: { title: string; sub?: string; meta?: string; icon?: IconName; href?: Href; onPress?: () => void; right?: ReactNode }) {
  const inner = (
    <>
      {icon && <View style={{ width: 34 }}><Icon name={icon} /></View>}
      <View style={{ flex: 1, gap: 3 }}>
        {meta ? <Small color={C.teal}>{meta}</Small> : null}
        <Text style={s.rowTitle}>{title}</Text>{sub ? <Small>{sub}</Small> : null}
      </View>
      {right ?? <Icon name="chevron-forward" size={18} color={C.muted} />}
    </>
  );
  const pressable = <Pressable accessibilityRole={href ? 'link' : 'button'} accessibilityLabel={[meta, title, sub].filter(Boolean).join('. ')} onPress={onPress} style={s.row}>{inner}</Pressable>;
  return href ? <Link href={href} asChild>{pressable}</Link> : pressable;
}
export function Field({ label, hint, style, ...p }: TextInputProps & { label: string; hint?: string }) {
  const [on, set] = useState(false);
  return (
    <View style={{ gap: 6, marginBottom: 16 }}>
      <Text style={s.label}>{label}</Text>
      <TextInput accessibilityLabel={label} accessibilityHint={hint} placeholderTextColor="#857C6E" selectionColor={C.gold} onFocus={() => set(true)} onBlur={() => set(false)}
        {...p} style={[s.input, p.multiline && { minHeight: 120, textAlignVertical: 'top' }, on && { borderColor: C.gold }, style]} />
      {hint ? <Small>{hint}</Small> : null}
    </View>
  );
}
export function Chips<T extends string>({ options, value, onChange, label, wrap }: { options: readonly (readonly [T, string])[]; value: T; onChange: (v: T) => void; label: string; wrap?: boolean }) {
  const list = options.map(([v, l]) => (
    <Pressable key={v} accessibilityRole="radio" accessibilityState={{ checked: v === value }} accessibilityLabel={l} onPress={() => onChange(v)} style={[s.chip, v === value && { backgroundColor: C.gold, borderColor: C.gold }]}>
      <Text style={[s.chipText, v === value && { color: C.ink }]}>{l}</Text>
    </Pressable>
  ));
  return wrap ? <View accessibilityRole="radiogroup" accessibilityLabel={label} style={[s.chips, { flexWrap: 'wrap' }]}>{list}</View>
    : <ScrollView horizontal showsHorizontalScrollIndicator={false} accessibilityLabel={label} style={{ marginHorizontal: -20, flexGrow: 0 }} contentContainerStyle={[s.chips, { paddingHorizontal: 20 }]}>{list}</ScrollView>;
}
export function Check({ label, value, onChange, children }: { label: string; value: boolean; onChange: (v: boolean) => void; children?: ReactNode }) {
  return (
    <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: value }} accessibilityLabel={label} onPress={() => onChange(!value)} style={s.check}>
      <Icon name={value ? 'checkbox' : 'square-outline'} color={value ? C.gold : C.muted} size={24} />
      <View style={{ flex: 1 }}>{children ?? <P>{label}</P>}</View>
    </Pressable>
  );
}
export const Note = ({ children, tone = C.teal }: { children: ReactNode; tone?: string }) => <View style={[s.note, { borderColor: tone }]}><Text style={[s.p, { fontSize: 15, lineHeight: 22 }]}>{children}</Text></View>;
export const ErrorText = ({ children }: { children?: string }) => children ? <Text accessibilityRole="alert" accessibilityLiveRegion="polite" style={[s.p, { color: C.red, marginBottom: 12 }]}>{children}</Text> : null;
export const Empty = ({ title, body, action }: { title: string; body: string; action?: ReactNode }) => <View style={{ paddingVertical: 28, gap: 8 }}><Text style={s.rowTitle}>{title}</Text><P muted>{body}</P>{action}</View>;
export function Loaded<T>({ q, children }: { q: { data?: T; error: string; loading: boolean; reload: () => void }; children: (d: T) => ReactNode }) {
  if (q.data !== undefined) return <>{q.error ? <ErrorText>{q.error}</ErrorText> : null}{children(q.data)}</>;
  if (q.loading) return <ActivityIndicator accessibilityLabel="Loading" color={C.gold} style={{ marginVertical: 40 }} />;
  return <Empty title="Couldn’t load this" body={q.error} action={<Button label="Try again" kind="line" onPress={q.reload} />} />;
}
export function Blocks({ items }: { items: Block[] }) {
  return <>{items.map((b, i) => {
    if ('h' in b) return <H2 key={i}>{b.h}</H2>;
    if ('p' in b) return <View key={i} style={{ marginBottom: 12 }}><P>{b.p}</P></View>;
    if ('note' in b) return <Note key={i}>{b.note}</Note>;
    const list = 'ol' in b ? b.ol : b.ul;
    return <View key={i} style={{ gap: 10, marginBottom: 14 }}>{list.map((t, j) => (
      <View key={j} style={{ flexDirection: 'row' }}><Text style={[s.p, { width: 26, color: C.gold }]}>{'ol' in b ? `${j + 1}.` : '•'}</Text><Text style={[s.p, { flex: 1 }]}>{t}</Text></View>))}</View>;
  })}</>;
}
export function Byline({ p, extra }: { p: Person; extra?: string }) {
  return (
    <Pressable accessibilityRole="link" accessibilityLabel={`${p.display_name}, ${roleLabel(p.role)}${p.verified ? ', verified' : ''}. View profile`} hitSlop={8} onPress={() => p.id && router.push(`/member/${p.id}`)} style={{ flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 6 }}>
      <Small color={C.bone}>{p.display_name}</Small>{p.verified && <Icon name="checkmark-circle" size={15} color={C.teal} />}<Small>{[roleLabel(p.role), extra].filter(Boolean).join(' · ')}</Small>
    </Pressable>
  );
}
export const TextLink = ({ label, onPress }: { label: string; onPress: () => void }) => <Pressable accessibilityRole="link" hitSlop={10} onPress={onPress} style={{ minHeight: 32, justifyContent: 'center' }}><Text style={[s.small, { color: C.gold, textDecorationLine: 'underline' }]}>{label}</Text></Pressable>;
export const open = (url: string) => { if (/^https:\/\//i.test(url)) void WebBrowser.openBrowserAsync(url); };
export const say = (title: string, body = '') => { if (Platform.OS === 'web') window.alert([title, body].filter(Boolean).join('\n\n')); else Alert.alert(title, body); };
export function confirm(title: string, body: string, action: string, run: () => void) {
  if (Platform.OS === 'web') { if (window.confirm(`${title}\n\n${body}`)) run(); return; }
  Alert.alert(title, body, [{ text: 'Cancel', style: 'cancel' }, { text: action, style: 'destructive', onPress: run }]);
}
/** Wraps a submit handler with busy and error state so a double tap can't send twice. */
export function useSubmit() {
  const [busy, setBusy] = useState(false); const [error, setError] = useState('');
  const run = async (fn: () => Promise<void>) => { if (busy) return; setBusy(true); setError(''); try { await fn(); } catch (e) { setError((e as Error).message); } finally { setBusy(false); } };
  return { busy, error, setError, run };
}
const s = StyleSheet.create({
  screen: { paddingHorizontal: 20, paddingTop: 20, paddingBottom: 48, flexGrow: 1, alignItems: 'center' },
  column: { width: '100%', maxWidth: 680 },
  h1: { fontFamily: F.display, fontSize: 31, lineHeight: 38, color: C.bone, marginBottom: 8 },
  h2: { fontFamily: F.display, fontSize: 22, lineHeight: 29, color: C.gold, marginTop: 20, marginBottom: 8 },
  p: { fontFamily: F.body, fontSize: 16, lineHeight: 25, color: C.bone },
  small: { fontFamily: F.body, fontSize: 14, lineHeight: 20 },
  button: { minHeight: 50, borderRadius: 4, borderWidth: 1, borderColor: '#6B6250', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 18, paddingVertical: 12, marginTop: 10 },
  buttonText: { fontFamily: F.bold, fontSize: 16, textAlign: 'center' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 60, paddingVertical: 14, borderBottomWidth: 1, borderColor: C.line },
  rowTitle: { fontFamily: F.bold, fontSize: 16, lineHeight: 23, color: C.bone },
  label: { fontFamily: F.bold, fontSize: 15, color: C.bone },
  input: { fontFamily: F.body, fontSize: 16, color: C.bone, backgroundColor: C.panel, borderWidth: 1, borderColor: '#6B6250', borderRadius: 4, paddingHorizontal: 14, paddingVertical: 12, minHeight: 50 },
  chips: { flexDirection: 'row', gap: 8, paddingVertical: 12 },
  chip: { minHeight: 44, justifyContent: 'center', paddingHorizontal: 15, borderRadius: 22, borderWidth: 1, borderColor: '#6B6250' },
  chipText: { fontFamily: F.bold, fontSize: 14, color: C.bone },
  check: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, minHeight: 48, paddingVertical: 10 },
  note: { borderLeftWidth: 2, paddingLeft: 14, paddingVertical: 4, marginVertical: 14 },
});
