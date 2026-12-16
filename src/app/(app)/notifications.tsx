import { router } from 'expo-router';
import { Pressable, Text, View } from 'react-native';
import { api } from '../../api';
import { useAuth } from '../../auth/AuthContext';
import { Card, Empty, ErrorNote, Loading, Screen, Title } from '../../components/ui';
import { useApi } from '../../hooks/useApi';
import { canOpenModule } from '../../rbac/permissions';
import { useTheme } from '../../theme';

export default function Notifications() {
  const t = useTheme();
  const { user } = useAuth();
  const { data, error, loading, reload } = useApi(() => api.getNotifications());
  const unread = data?.filter((n) => n.unread).length ?? 0;
  return (
    <Screen refreshing={loading && !!data} onRefresh={reload}>
      <Title subtitle={unread ? `${unread} unread` : 'All caught up'}>Alerts</Title>
      <Card>
        {loading && !data ? <Loading /> : error ? <ErrorNote message={error} onRetry={reload} /> :
          data?.length ? data.map((n) => {
            const link = n.module && canOpenModule(user?.role, n.module) ? n.module : null;
            return (
              <Pressable key={n.id} disabled={!link} onPress={() => link && router.push(`/module/${link}`)}
                style={{ paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: t.border, flexDirection: 'row', gap: 10 }}>
                <View style={{ width: 8, height: 8, borderRadius: 4, marginTop: 7, backgroundColor: n.unread ? t.primary : 'transparent' }} />
                <View style={{ flex: 1 }}>
                  <Text style={{ color: t.text, fontWeight: n.unread ? '700' : '500', fontSize: 15 }}>{n.title}</Text>
                  <Text style={{ color: t.muted, marginTop: 2 }}>{n.body}</Text>
                  <Text style={{ color: t.muted, fontSize: 12, marginTop: 4 }}>{n.date}{link ? ' · Tap to open' : ''}</Text>
                </View>
              </Pressable>
            );
          }) : <Empty text="No alerts." />}
      </Card>
    </Screen>
  );
}
