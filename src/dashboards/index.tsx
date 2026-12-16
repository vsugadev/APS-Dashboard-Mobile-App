import { api } from '../api';
import { PortalLinks } from '../components/Portals';
import { Card, Empty, ErrorNote, Loading, Row } from '../components/ui';
import { useApi } from '../hooks/useApi';
import { Announcements, HomeworkList, Stats, TodaySchedule } from './Sections';

/** Administrator: whole system. */
export function AdminDashboard() {
  const users = useApi(() => api.getPeople('users'));
  return (
    <>
      <Stats loader={() => api.getSchoolStats()} />
      <Card title="User accounts">
        {users.loading && !users.data ? <Loading /> : users.error ? <ErrorNote message={users.error} onRetry={users.reload} /> :
          <Row title="Total accounts" right={String(users.data?.length ?? 0)} subtitle="All roles" />}
      </Card>
      <ReportsPreview />
      <Announcements />
      <PortalLinks />
    </>
  );
}

/** Head Master and Vice Principal: school leadership view. */
export function LeadershipDashboard() {
  const classes = useApi(() => api.getClasses());
  const staff = useApi(() => api.getPeople('staff'));
  const onLeave = staff.data?.filter((s) => s.status === 'on-leave') ?? [];
  return (
    <>
      <Stats loader={() => api.getSchoolStats()} />
      <Card title="Attendance by class (today)">
        {classes.loading && !classes.data ? <Loading /> : classes.error ? <ErrorNote message={classes.error} onRetry={classes.reload} /> :
          classes.data?.map((c) => <Row key={c.id} title={`${c.name} · ${c.subject}`} subtitle={c.teacher} right={c.attendanceToday} />)}
      </Card>
      <Card title="Staff on leave">
        {staff.loading && !staff.data ? <Loading /> : staff.error ? <ErrorNote message={staff.error} onRetry={staff.reload} /> :
          onLeave.length ? onLeave.map((s) => <Row key={s.id} title={s.name} subtitle={s.detail} badge={{ text: 'on leave', tone: 'warn' }} />) :
          <Empty text="All staff present." />}
      </Card>
      <ReportsPreview />
      <Announcements />
      <PortalLinks />
    </>
  );
}

export function TeacherDashboard() {
  return (
    <>
      <Stats loader={() => api.getMyStats()} />
      <TodaySchedule />
      <Announcements />
      <PortalLinks />
    </>
  );
}

export function StudentDashboard() {
  return (
    <>
      <Stats loader={() => api.getMyStats()} />
      <TodaySchedule />
      <HomeworkList title="Homework" />
      <Announcements />
      <PortalLinks />
    </>
  );
}

/** Parent Portal home: only the parent's own children. */
export function ParentDashboard() {
  const children = useApi(() => api.getChildren());
  return (
    <>
      <Stats loader={() => api.getMyStats()} />
      <Card title="My children">
        {children.loading && !children.data ? <Loading /> : children.error ? <ErrorNote message={children.error} onRetry={children.reload} /> :
          children.data?.length ? children.data.map((c) => (
            <Row key={c.id} title={c.name} subtitle={`${c.className} · Attendance ${c.attendance} · ${c.homeworkDue} homework due`} right={c.average} />
          )) : <Empty text="No children are linked to this account. Contact the school office." />}
      </Card>
      <HomeworkList title="Children's homework" />
      <Announcements />
      <PortalLinks />
    </>
  );
}

function ReportsPreview() {
  const { data, error, loading, reload } = useApi(() => api.getReports());
  return (
    <Card title="Latest reports">
      {loading && !data ? <Loading /> : error ? <ErrorNote message={error} onRetry={reload} /> :
        data?.slice(0, 2).map((r) => <Row key={r.id} title={r.title} subtitle={`${r.period} · ${r.summary}`} />)}
    </Card>
  );
}
