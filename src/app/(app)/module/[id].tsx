import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { Pressable, Text, View } from 'react-native';
import { api } from '../../../api';
import { useAuth } from '../../../auth/AuthContext';
import { PortalLinks } from '../../../components/Portals';
import { Card, Empty, ErrorNote, Loading, Row, Screen, StatGrid, Title } from '../../../components/ui';
import { useApi } from '../../../hooks/useApi';
import { describe, getModule } from '../../../modules/registry';
import { canOpenModule } from '../../../rbac/permissions';
import { useTheme } from '../../../theme';

export function BackLink({ label = 'Modules' }: { label?: string }) {
  const t = useTheme();
  return (
    <Pressable accessibilityRole="button" onPress={() => (router.canGoBack() ? router.back() : router.navigate('/modules'))}
      style={{ flexDirection: 'row', alignItems: 'center', gap: 2 }}>
      <Ionicons name="chevron-back" size={20} color={t.primary} />
      <Text style={{ color: t.primary, fontSize: 16 }}>{label}</Text>
    </Pressable>
  );
}

export default function ModuleScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user } = useAuth();
  const m = getModule(String(id));
  const allowed = !!m && canOpenModule(user?.role, m.id);
  // Key by id so switching modules always reloads.
  return allowed && user ? <ModuleBody key={m!.id} id={m!.id} title={m!.title} subtitle={describe(m!, user.role)} /> : (
    <Screen>
      <BackLink />
      <Title>Not available</Title>
      <ErrorNote message="This module isn't available for your role." />
    </Screen>
  );
}

function ModuleBody({ id, title, subtitle }: { id: string; title: string; subtitle: string }) {
  const t = useTheme();
  const { data, error, loading, reload } = useApi(() => api.getModule(id));
  return (
    <Screen refreshing={loading && !!data} onRefresh={reload}>
      <BackLink />
      <Title subtitle={subtitle}>{title}</Title>
      {loading && !data ? <Loading /> : error ? <ErrorNote message={error} onRetry={reload} /> : data ? (
        <>
          {data.stats?.length ? <StatGrid stats={data.stats} /> : null}
          {data.sections.length ? data.sections.map((s) => (
            <Card key={s.title} title={s.title}>
              {s.items.length ? s.items.map((i) => <Row key={i.id} title={i.title} subtitle={i.subtitle} right={i.right} badge={i.badge} />) : <Empty text="Nothing here yet." />}
            </Card>
          )) : <Empty text="Nothing here yet." />}
          {data.footnote ? (
            <View style={{ gap: 12 }}>
              <Text style={{ color: t.muted }}>{data.footnote}</Text>
              <PortalLinks />
            </View>
          ) : null}
        </>
      ) : null}
    </Screen>
  );
}
