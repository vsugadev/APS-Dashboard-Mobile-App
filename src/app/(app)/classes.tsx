import { api } from '../../api';
import { Can } from '../../components/Guard';
import { Card, Empty, ErrorNote, Loading, Row, Screen, Title } from '../../components/ui';
import { HomeworkList, TodaySchedule } from '../../dashboards/Sections';
import { useAuth } from '../../auth/AuthContext';
import { useApi } from '../../hooks/useApi';

export default function Classes() {
  const { user, can } = useAuth();
  const classes = useApi(() => api.getClasses());
  const grades = useApi(() => api.getGrades(), can('grades.own.view') && user?.role === 'student');
  const scope = user?.role === 'teacher' ? 'Classes you teach' : user?.role === 'student' ? 'Your enrolled classes' : 'All classes';

  return (
    <Screen refreshing={classes.loading} onRefresh={() => { void classes.reload(); void grades.reload(); }}>
      <Title subtitle={scope}>Classes</Title>
      <Can any={['timetable.view']}><TodaySchedule /></Can>
      <Card title={scope}>
        {classes.loading && !classes.data ? <Loading /> : classes.error ? <ErrorNote message={classes.error} onRetry={classes.reload} /> :
          classes.data?.length ? classes.data.map((c) => (
            <Row key={c.id} title={`${c.subject} · ${c.name}`}
              subtitle={[c.teacher, c.room && `Room ${c.room}`, c.time].filter(Boolean).join(' · ')}
              right={c.attendanceToday} />
          )) : <Empty text="No classes." />}
      </Card>
      {user?.role === 'student' ? (
        <Card title="My grades">
          {grades.loading && !grades.data ? <Loading /> : grades.error ? <ErrorNote message={grades.error} onRetry={grades.reload} /> :
            grades.data?.map((g) => <Row key={g.id} title={g.subject} subtitle={`${g.term} · ${g.percent}%`} right={g.grade} />)}
        </Card>
      ) : null}
      <Can any={['grades.class.view']}><HomeworkList title="Assigned homework" /></Can>
    </Screen>
  );
}
