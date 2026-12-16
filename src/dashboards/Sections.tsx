import { api } from '../api';
import { Card, Empty, ErrorNote, Loading, Row, StatGrid } from '../components/ui';
import { useApi } from '../hooks/useApi';
import type { Homework, Stat } from '../types';

export function Stats({ loader }: { loader: () => Promise<Stat[]> }) {
  const { data, error, loading, reload } = useApi(loader);
  if (loading && !data) return <Loading />;
  if (error) return <ErrorNote message={error} onRetry={reload} />;
  return <StatGrid stats={data ?? []} />;
}

export function Announcements({ limit = 3 }: { limit?: number }) {
  const { data, error, loading, reload } = useApi(() => api.getAnnouncements());
  return (
    <Card title="Announcements">
      {loading && !data ? <Loading /> : error ? <ErrorNote message={error} onRetry={reload} /> :
        data?.length ? data.slice(0, limit).map((a) => <Row key={a.id} title={a.title} subtitle={`${a.date} · ${a.author}`} />) :
        <Empty text="No announcements." />}
    </Card>
  );
}

export function TodaySchedule() {
  const { data, error, loading, reload } = useApi(() => api.getTimetable());
  return (
    <Card title="Today">
      {loading && !data ? <Loading /> : error ? <ErrorNote message={error} onRetry={reload} /> :
        data?.length ? data.map((s) => <Row key={s.id} title={`${s.time}  ${s.subject}`} subtitle={[s.teacher, `Room ${s.room}`].filter(Boolean).join(' · ')} />) :
        <Empty text="Nothing scheduled today." />}
    </Card>
  );
}

const HW_TONE: Record<Homework['status'], 'good' | 'warn' | 'bad' | 'neutral'> = {
  pending: 'warn', submitted: 'neutral', late: 'bad', graded: 'good',
};

export function HomeworkList({ title = 'Homework' }: { title?: string }) {
  const { data, error, loading, reload } = useApi(() => api.getHomework());
  return (
    <Card title={title}>
      {loading && !data ? <Loading /> : error ? <ErrorNote message={error} onRetry={reload} /> :
        data?.length ? data.map((h) => <Row key={h.id} title={h.title} subtitle={`${h.subject} · due ${h.due}`} badge={{ text: h.status, tone: HW_TONE[h.status] }} />) :
        <Empty text="No homework." />}
    </Card>
  );
}
