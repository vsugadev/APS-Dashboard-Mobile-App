import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Pressable, Text, View } from 'react-native';
import type { ModuleDef } from '../modules/registry';
import { useTheme } from '../theme';

export function openModule(m: ModuleDef) {
  if (m.route === '/people') router.push(`/people?scope=${m.id}`);
  else if (m.route) router.push(m.route);
  else router.push(`/module/${m.id}`);
}

export function ModuleTile({ m, subtitle, compact }: { m: ModuleDef; subtitle?: string; compact?: boolean }) {
  const t = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={m.title}
      onPress={() => openModule(m)}
      style={({ pressed }) => ({
        flexBasis: compact ? '30%' : '47%', flexGrow: 1, backgroundColor: t.card, borderColor: t.border,
        borderWidth: 1, borderRadius: 16, padding: 14, opacity: pressed ? 0.8 : 1, gap: 8,
      })}
    >
      <View style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: m.color, alignItems: 'center', justifyContent: 'center' }}>
        <Ionicons name={m.icon} size={22} color="#fff" />
      </View>
      <Text style={{ color: t.text, fontWeight: '600', fontSize: compact ? 13 : 15 }} numberOfLines={2}>{m.title}</Text>
      {subtitle && !compact ? <Text style={{ color: t.muted, fontSize: 12 }} numberOfLines={2}>{subtitle}</Text> : null}
    </Pressable>
  );
}
