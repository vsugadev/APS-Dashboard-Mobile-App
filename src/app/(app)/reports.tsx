import { api } from '../../api';
import { Card, Empty, ErrorNote, Loading, Screen, StatGrid, Title } from '../../components/ui';
import { useApi } from '../../hooks/useApi';
import { Text } from 'react-native';
import { useTheme } from '../../theme';
import { BackLink } from './module/[id]';

export default function Reports() {
  const t = useTheme();
  const { data, error, loading, reload } = useApi(() => api.getReports());
  return (
    <Screen refreshing={loading} onRefresh={reload}>
      <BackLink />
      <Title subtitle="School-wide reports">Reports</Title>
      {loading && !data ? <Loading /> : error ? <ErrorNote message={error} onRetry={reload} /> :
        data?.length ? data.map((r) => (
          <Card key={r.id} title={r.title}>
            <Text style={{ color: t.muted, marginBottom: 4 }}>{r.period}</Text>
            <Text style={{ color: t.text, marginBottom: r.metrics?.length ? 12 : 0 }}>{r.summary}</Text>
            {r.metrics?.length ? <StatGrid stats={r.metrics} /> : null}
          </Card>
        )) : <Empty text="No reports available." />}
    </Screen>
  );
}
