import type { ReactNode } from 'react';
import { ActivityIndicator, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ROLE_COLORS, useTheme } from '../theme';
import type { Role, Stat } from '../types';
import { ROLE_LABELS } from '../types';

export function Screen({ children, refreshing, onRefresh }: { children: ReactNode; refreshing?: boolean; onRefresh?: () => void }) {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: t.bg }}
      contentContainerStyle={{ padding: 16, paddingTop: insets.top + 12, paddingBottom: 32, gap: 16 }}
      refreshControl={onRefresh ? <RefreshControl refreshing={!!refreshing} onRefresh={onRefresh} /> : undefined}
    >
      {children}
    </ScrollView>
  );
}

export function Title({ children, subtitle }: { children: ReactNode; subtitle?: string }) {
  const t = useTheme();
  return (
    <View>
      <Text style={{ fontSize: 26, fontWeight: '700', color: t.text }}>{children}</Text>
      {subtitle ? <Text style={{ fontSize: 14, color: t.muted, marginTop: 2 }}>{subtitle}</Text> : null}
    </View>
  );
}

export function Card({ title, children, style }: { title?: string; children: ReactNode; style?: ViewStyle }) {
  const t = useTheme();
  return (
    <View style={[styles.card, { backgroundColor: t.card, borderColor: t.border }, style]}>
      {title ? <Text style={{ fontSize: 16, fontWeight: '600', color: t.text, marginBottom: 8 }}>{title}</Text> : null}
      {children}
    </View>
  );
}

export function StatGrid({ stats }: { stats: Stat[] }) {
  const t = useTheme();
  return (
    <View style={styles.grid}>
      {stats.map((s) => {
        const tone = s.tone ?? 'neutral';
        return (
          <View key={s.label} style={[styles.stat, { backgroundColor: t.card, borderColor: t.border }]}>
            <Text style={{ fontSize: 13, color: t.muted }}>{s.label}</Text>
            <Text style={{ fontSize: 24, fontWeight: '700', color: tone === 'neutral' ? t.text : t[tone], marginTop: 4 }}>{s.value}</Text>
            {s.hint ? <Text style={{ fontSize: 12, color: t.muted, marginTop: 2 }}>{s.hint}</Text> : null}
          </View>
        );
      })}
    </View>
  );
}

export function Row({ title, subtitle, right, badge }: { title: string; subtitle?: string; right?: string; badge?: { text: string; tone: 'good' | 'warn' | 'bad' | 'neutral' } }) {
  const t = useTheme();
  return (
    <View style={[styles.row, { borderBottomColor: t.border }]}>
      <View style={{ flex: 1 }}>
        <Text style={{ fontSize: 15, fontWeight: '500', color: t.text }}>{title}</Text>
        {subtitle ? <Text style={{ fontSize: 13, color: t.muted, marginTop: 2 }}>{subtitle}</Text> : null}
      </View>
      {badge ? (
        <View style={{ backgroundColor: t[`${badge.tone}Bg`], paddingHorizontal: 8, paddingVertical: 3, borderRadius: 999 }}>
          <Text style={{ fontSize: 12, fontWeight: '600', color: t[badge.tone] }}>{badge.text}</Text>
        </View>
      ) : null}
      {right ? <Text style={{ fontSize: 14, fontWeight: '600', color: t.text, marginLeft: 8 }}>{right}</Text> : null}
    </View>
  );
}

export function RoleBadge({ role }: { role: Role }) {
  return (
    <View style={{ alignSelf: 'flex-start', backgroundColor: ROLE_COLORS[role], paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999 }}>
      <Text style={{ color: '#fff', fontSize: 12, fontWeight: '700' }}>{ROLE_LABELS[role]}</Text>
    </View>
  );
}

export function Loading() {
  const t = useTheme();
  return <View style={{ padding: 24, alignItems: 'center' }}><ActivityIndicator color={t.primary} /></View>;
}

export function ErrorNote({ message, onRetry }: { message: string; onRetry?: () => void }) {
  const t = useTheme();
  return (
    <View style={{ backgroundColor: t.badBg, padding: 12, borderRadius: 12 }}>
      <Text style={{ color: t.bad }}>{message}</Text>
      {onRetry ? <Pressable onPress={onRetry}><Text style={{ color: t.bad, fontWeight: '700', marginTop: 6 }}>Try again</Text></Pressable> : null}
    </View>
  );
}

export function Empty({ text }: { text: string }) {
  const t = useTheme();
  return <Text style={{ color: t.muted, paddingVertical: 8 }}>{text}</Text>;
}

export function Button({ label, onPress, disabled, variant = 'primary' }: { label: string; onPress: () => void; disabled?: boolean; variant?: 'primary' | 'outline' }) {
  const t = useTheme();
  const primary = variant === 'primary';
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [styles.button, {
        backgroundColor: primary ? t.primary : 'transparent',
        borderColor: t.primary, opacity: disabled ? 0.5 : pressed ? 0.85 : 1,
      }]}
    >
      <Text style={{ color: primary ? t.primaryText : t.primary, fontWeight: '700', fontSize: 16 }}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 16, borderWidth: StyleSheet.hairlineWidth, padding: 16 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  stat: { flexGrow: 1, flexBasis: '45%', borderRadius: 16, borderWidth: StyleSheet.hairlineWidth, padding: 14 },
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10, borderBottomWidth: StyleSheet.hairlineWidth, gap: 8 },
  button: { borderRadius: 12, paddingVertical: 14, alignItems: 'center', borderWidth: 1.5 },
});
