import { api } from '../../api';
import { PortalLinks } from '../../components/Portals';
import { Card, Empty, ErrorNote, Loading, Row, Screen, Title } from '../../components/ui';
import { HomeworkList } from '../../dashboards/Sections';
import { useApi } from '../../hooks/useApi';

/** Parent Portal: a parent sees only the children linked to their account. */
export default function Children() {
  const children = useApi(() => api.getChildren());
  const grades = useApi(() => api.getGrades());
  return (
    <Screen refreshing={children.loading} onRefresh={() => { void children.reload(); void grades.reload(); }}>
      <Title subtitle="Parent Portal">My Children</Title>
      {children.loading && !children.data ? <Loading /> : children.error ? <ErrorNote message={children.error} onRetry={children.reload} /> :
        children.data?.length ? children.data.map((c) => (
          <Card key={c.id} title={c.name}>
            <Row title="Class" right={c.className} />
            <Row title="Attendance" right={c.attendance} />
            <Row title="Average grade" right={c.average} />
            <Row title="Homework due" right={String(c.homeworkDue)} />
          </Card>
        )) : <Empty text="No children are linked to this account. Contact the school office." />}
      <Card title="Recent grades">
        {grades.loading && !grades.data ? <Loading /> : grades.error ? <ErrorNote message={grades.error} onRetry={grades.reload} /> :
          grades.data?.map((g) => <Row key={g.id} title={g.subject} subtitle={`${g.term} · ${g.percent}%`} right={g.grade} />)}
      </Card>
      <HomeworkList title="Homework" />
      <PortalLinks />
    </Screen>
  );
}
