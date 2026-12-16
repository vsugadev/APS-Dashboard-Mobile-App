import { useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { api, type PeopleScope } from '../../api';
import { useAuth } from '../../auth/AuthContext';
import { Card, Empty, ErrorNote, Loading, Row, Screen, Title } from '../../components/ui';
import { useApi } from '../../hooks/useApi';
import { useTheme } from '../../theme';
import { BackLink } from './module/[id]';
import { ROLE_LABELS } from '../../types';

export default function People() {
  const t = useTheme();
  const { can, user } = useAuth();
  const scopes = ([
    can('users.view') && { key: 'users', label: 'All users' },
    can('staff.view') && { key: 'staff', label: 'Staff' },
    can('students.view') && { key: 'students', label: user?.role === 'teacher' ? 'My students' : 'Students' },
  ].filter(Boolean)) as { key: PeopleScope; label: string }[];
  const params = useLocalSearchParams<{ scope?: string }>();
  const wanted = scopes.find((s) => s.key === params.scope)?.key;
  const [scope, setScope] = useState<PeopleScope>(wanted ?? scopes[0]?.key ?? 'students');
  useEffect(() => { if (wanted) setScope(wanted); }, [wanted]);
  const [refreshKey, setRefreshKey] = useState(0);
  const pick = (s: PeopleScope) => setScope(s);

  return (
    <Screen refreshing={false} onRefresh={() => setRefreshKey((k) => k + 1)}>
      <BackLink />
      <Title>People</Title>
      {scopes.length > 1 ? (
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {scopes.map((s) => (
            <Pressable key={s.key} onPress={() => pick(s.key)}
              style={{ paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999, backgroundColor: scope === s.key ? t.primary : t.card, borderWidth: 1, borderColor: t.border }}>
              <Text style={{ color: scope === s.key ? t.primaryText : t.text, fontWeight: '600' }}>{s.label}</Text>
            </Pressable>
          ))}
        </View>
      ) : null}
      {scopes.length ? <PeopleList key={`${scope}-${refreshKey}`} scope={scope} /> : <Empty text="You don't have access to people lists." />}
    </Screen>
  );
}

/** Remounted (via key) whenever the scope changes, so it always loads the right list. */
function PeopleList({ scope }: { scope: PeopleScope }) {
  const { data, error, loading, reload } = useApi(() => api.getPeople(scope));
  return (
      <Card>
        {loading && !data ? <Loading /> : error ? <ErrorNote message={error} onRetry={reload} /> :
          data?.length ? data.map((p) => (
            <Row key={p.id} title={p.name} subtitle={[ROLE_LABELS[p.role], p.detail].filter(Boolean).join(' · ')}
              badge={p.status && p.status !== 'active' ? { text: p.status, tone: p.status === 'on-leave' ? 'warn' : 'neutral' } : undefined} />
          )) : <Empty text="No people to show." />}
      </Card>
  );
}
