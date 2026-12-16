import type {
  Announcement, Child, ClassSection, GradeItem, Homework, Person, ReportItem, Role, Stat, TimetableSlot, User,
} from '../types';
import { can } from '../rbac/permissions';
import { canOpenModule } from '../rbac/permissions';
import { mockModuleData, mockNotifications } from './mockModules';
import { ApiError, ForbiddenError, type LoginResult, type PeopleScope, type SchoolApi } from './types';

const SCHOOL = 'APS Demo School';

/** Demo accounts — password for all of them is "demo". */
export const DEMO_USERS: Record<string, User> = {
  admin: { id: 'u1', name: 'Alex Morgan', email: 'admin@aps.demo', role: 'admin', schoolName: SCHOOL },
  vp: { id: 'u2', name: 'Priya Nair', email: 'vp@aps.demo', role: 'vp', schoolName: SCHOOL },
  hm: { id: 'u3', name: 'Daniel Okafor', email: 'hm@aps.demo', role: 'hm', schoolName: SCHOOL },
  teacher: { id: 'u4', name: 'Maria Lopez', email: 'teacher@aps.demo', role: 'teacher', schoolName: SCHOOL },
  student: { id: 'u5', name: 'Sam Carter', email: 'student@aps.demo', role: 'student', schoolName: SCHOOL, className: 'Grade 8 - B' },
  parent: { id: 'u6', name: 'Jordan Carter', email: 'parent@aps.demo', role: 'parent', schoolName: SCHOOL },
};

const delay = (ms = 350) => new Promise((r) => setTimeout(r, ms));

const announcements: Announcement[] = [
  { id: 'a1', title: 'Winter break schedule', body: 'School closes Dec 19 and reopens Jan 5.', date: '2026-12-15', author: 'Head Master' },
  { id: 'a2', title: 'Parent-teacher conferences', body: 'Sign-ups open for the January conferences.', date: '2026-12-12', author: 'Vice Principal' },
  { id: 'a3', title: 'Science fair winners', body: 'Congratulations to all participants!', date: '2026-12-10', author: 'Science Dept.' },
];

const allClasses: ClassSection[] = [
  { id: 'c1', name: 'Grade 8 - B', subject: 'Mathematics', room: '204', time: '08:30', teacher: 'Maria Lopez', studentCount: 28, attendanceToday: '26/28' },
  { id: 'c2', name: 'Grade 7 - A', subject: 'Mathematics', room: '204', time: '10:15', teacher: 'Maria Lopez', studentCount: 30, attendanceToday: '29/30' },
  { id: 'c3', name: 'Grade 8 - B', subject: 'Science', room: 'Lab 2', time: '11:30', teacher: 'James Chen', studentCount: 28, attendanceToday: '26/28' },
  { id: 'c4', name: 'Grade 8 - B', subject: 'English', room: '110', time: '13:00', teacher: 'Aisha Rahman', studentCount: 28, attendanceToday: '27/28' },
  { id: 'c5', name: 'Grade 9 - C', subject: 'History', room: '305', time: '09:20', teacher: 'Tom Becker', studentCount: 25, attendanceToday: '22/25' },
];

const staff: Person[] = [
  { id: 's1', name: 'Priya Nair', role: 'vp', detail: 'Vice Principal', status: 'active' },
  { id: 's2', name: 'Maria Lopez', role: 'teacher', detail: 'Mathematics', status: 'active' },
  { id: 's3', name: 'James Chen', role: 'teacher', detail: 'Science', status: 'active' },
  { id: 's4', name: 'Aisha Rahman', role: 'teacher', detail: 'English', status: 'on-leave' },
  { id: 's5', name: 'Tom Becker', role: 'teacher', detail: 'History', status: 'active' },
];

const students: Person[] = [
  { id: 'p1', name: 'Sam Carter', role: 'student', detail: 'Grade 8 - B · 96% attendance', status: 'active' },
  { id: 'p2', name: 'Lena Park', role: 'student', detail: 'Grade 8 - B · 99% attendance', status: 'active' },
  { id: 'p3', name: 'Omar Haddad', role: 'student', detail: 'Grade 7 - A · 91% attendance', status: 'active' },
  { id: 'p4', name: 'Chloe Martin', role: 'student', detail: 'Grade 7 - A · 88% attendance', status: 'active' },
  { id: 'p5', name: 'Ravi Shah', role: 'student', detail: 'Grade 9 - C · 94% attendance', status: 'inactive' },
];

export class MockSchoolApi implements SchoolApi {
  private user: User | null = null;

  constructor(private getToken: () => string | null) {}

  /** In demo mode the token is simply "demo:<role>". */
  private current(): User {
    if (this.user) return this.user;
    const token = this.getToken();
    const role = token?.startsWith('demo:') ? (token.slice(5) as Role) : null;
    const u = role ? DEMO_USERS[role] : undefined;
    if (!u) throw new ApiError('Not signed in', 401);
    this.user = u;
    return u;
  }

  private require(perm: Parameters<typeof can>[1]) {
    if (!can(this.current().role, perm)) throw new ForbiddenError();
  }

  async login(username: string, password: string): Promise<LoginResult> {
    await delay();
    const key = username.trim().toLowerCase().replace(/@aps\.demo$/, '');
    const user = DEMO_USERS[key];
    if (!user || password !== 'demo') throw new ApiError('Invalid username or password.', 401);
    this.user = user;
    return { token: `demo:${user.role}`, user };
  }

  async me() { await delay(100); return this.current(); }
  async logout() { this.user = null; }

  async getSchoolStats(): Promise<Stat[]> {
    await delay();
    this.require('school.stats.view');
    return [
      { label: 'Students', value: '1,248', hint: '+32 this term', tone: 'good' },
      { label: 'Teachers', value: '76', hint: '2 on leave', tone: 'neutral' },
      { label: 'Attendance today', value: '94.2%', hint: 'Target 95%', tone: 'warn' },
      { label: 'Open incidents', value: '3', hint: '1 new today', tone: 'bad' },
    ];
  }

  async getMyStats(): Promise<Stat[]> {
    await delay();
    const role = this.current().role;
    if (role === 'teacher') {
      return [
        { label: 'Classes today', value: '4' },
        { label: 'My students', value: '111' },
        { label: 'Attendance', value: '95%', tone: 'good' },
        { label: 'To grade', value: '18', tone: 'warn' },
      ];
    }
    if (role === 'parent') {
      return [
        { label: 'Children', value: '2' },
        { label: 'Avg attendance', value: '97%', tone: 'good' },
        { label: 'Homework due', value: '4', tone: 'warn' },
        { label: 'Unread notices', value: '2' },
      ];
    }
    if (role === 'student') {
      return [
        { label: 'Attendance', value: '96%', tone: 'good' },
        { label: 'Average', value: 'B+' },
        { label: 'Homework due', value: '3', tone: 'warn' },
        { label: 'Classes today', value: '5' },
      ];
    }
    return [];
  }

  async getAnnouncements() { await delay(); this.require('announcements.view'); return announcements; }

  async getPeople(scope: PeopleScope): Promise<Person[]> {
    await delay();
    const u = this.current();
    if (scope === 'users') {
      this.require('users.view');
      return [
        ...Object.values(DEMO_USERS).map((d) => ({ id: d.id, name: d.name, role: d.role, detail: d.email, status: 'active' as const })),
        ...staff.filter((s) => !Object.values(DEMO_USERS).some((d) => d.name === s.name)),
      ];
    }
    if (scope === 'staff') { this.require('staff.view'); return staff; }
    this.require('students.view');
    if (u.role === 'teacher') {
      const mine = allClasses.filter((c) => c.teacher === u.name).map((c) => c.name);
      return students.filter((s) => mine.some((m) => s.detail?.startsWith(m)));
    }
    return students;
  }

  async getClasses(): Promise<ClassSection[]> {
    await delay();
    this.require('classes.view');
    const u = this.current();
    if (u.role === 'teacher') return allClasses.filter((c) => c.teacher === u.name);
    if (u.role === 'student') return allClasses.filter((c) => c.name === u.className).map(({ attendanceToday, studentCount, ...c }) => c);
    return allClasses;
  }

  async getGrades(): Promise<GradeItem[]> {
    await delay();
    const role = this.current().role;
    if (!can(role, 'grades.own.view') && !can(role, 'grades.class.view')) throw new ForbiddenError();
    return [
      { id: 'g1', subject: 'Mathematics', grade: 'A-', percent: 91, term: 'Term 1' },
      { id: 'g2', subject: 'Science', grade: 'B+', percent: 87, term: 'Term 1' },
      { id: 'g3', subject: 'English', grade: 'B', percent: 83, term: 'Term 1' },
      { id: 'g4', subject: 'History', grade: 'A', percent: 94, term: 'Term 1' },
    ];
  }

  async getHomework(): Promise<Homework[]> {
    await delay();
    this.require('homework.view');
    return [
      { id: 'h1', subject: 'Mathematics', title: 'Linear equations worksheet', due: '2026-12-17', status: 'pending' },
      { id: 'h2', subject: 'Science', title: 'Lab report: density', due: '2026-12-18', status: 'pending' },
      { id: 'h3', subject: 'English', title: 'Book review draft', due: '2026-12-15', status: 'late' },
      { id: 'h4', subject: 'History', title: 'Timeline project', due: '2026-12-10', status: 'graded' },
    ];
  }

  async getReports(): Promise<ReportItem[]> {
    await delay();
    this.require('reports.view');
    return [
      { id: 'r1', title: 'Attendance report', period: 'November 2026', summary: 'Average 94.8%, down 0.6 pts from October.',
        metrics: [{ label: 'Avg', value: '94.8%' }, { label: 'Chronic absent', value: '41', tone: 'bad' }] },
      { id: 'r2', title: 'Academic performance', period: 'Term 1', summary: 'Pass rate 92%. Math improved most (+4 pts).',
        metrics: [{ label: 'Pass rate', value: '92%', tone: 'good' }, { label: 'Honor roll', value: '188' }] },
      { id: 'r3', title: 'Staff overview', period: 'December 2026', summary: '76 teachers, 2 on leave, 1 open position.',
        metrics: [{ label: 'On leave', value: '2', tone: 'warn' }, { label: 'Open roles', value: '1' }] },
    ];
  }

  async getTimetable(): Promise<TimetableSlot[]> {
    await delay();
    this.require('timetable.view');
    const u = this.current();
    const list = u.role === 'teacher' ? allClasses.filter((c) => c.teacher === u.name) : allClasses.filter((c) => c.name === u.className);
    return list
      .map((c) => ({ id: c.id, day: 'Today', time: c.time ?? '', subject: c.subject, room: c.room ?? '', teacher: u.role === 'student' ? c.teacher : c.name }))
      .sort((a, b) => a.time.localeCompare(b.time));
  }

  async getChildren(): Promise<Child[]> {
    await delay();
    this.require('children.view');
    return [
      { id: 'p1', name: 'Sam Carter', className: 'Grade 8 - B', attendance: '96%', average: 'B+', homeworkDue: 3 },
      { id: 'p6', name: 'Mia Carter', className: 'Grade 5 - A', attendance: '98%', average: 'A-', homeworkDue: 1 },
    ];
  }

  async getModule(id: string) {
    await delay();
    const u = this.current();
    if (!canOpenModule(u.role, id)) throw new ForbiddenError();
    return mockModuleData(id, u);
  }

  async getNotifications() {
    await delay();
    return mockNotifications(this.current().role);
  }
}
