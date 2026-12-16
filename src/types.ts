export type Role = 'admin' | 'vp' | 'hm' | 'teacher' | 'student' | 'parent';

export const ROLE_LABELS: Record<Role, string> = {
  admin: 'Administrator',
  vp: 'Vice Principal',
  hm: 'Head Master',
  teacher: 'Teacher',
  student: 'Student',
  parent: 'Parent',
};

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  schoolName?: string;
  /** For students: their class / grade, e.g. "Grade 8 - B" */
  className?: string;
}

export interface Stat {
  label: string;
  value: string;
  hint?: string;
  tone?: 'good' | 'warn' | 'bad' | 'neutral';
}

export interface Announcement {
  id: string;
  title: string;
  body: string;
  date: string;
  author: string;
}

export interface Person {
  id: string;
  name: string;
  role: Role;
  detail?: string;
  status?: 'active' | 'inactive' | 'on-leave';
}

export interface ClassSection {
  id: string;
  name: string;
  subject: string;
  room?: string;
  time?: string;
  teacher?: string;
  studentCount?: number;
  attendanceToday?: string;
}

export interface GradeItem {
  id: string;
  subject: string;
  grade: string;
  percent: number;
  term: string;
}

export interface Homework {
  id: string;
  subject: string;
  title: string;
  due: string;
  status: 'pending' | 'submitted' | 'late' | 'graded';
}

export interface ReportItem {
  id: string;
  title: string;
  period: string;
  summary: string;
  metrics?: Stat[];
}

export interface TimetableSlot {
  id: string;
  day: string;
  time: string;
  subject: string;
  room: string;
  teacher?: string;
}

/** A child linked to a parent account (Parent Portal). */
export interface Child {
  id: string;
  name: string;
  className: string;
  attendance: string;
  average: string;
  homeworkDue: number;
}

/** Generic, display-only content for a module screen. */
export interface ModuleItem {
  id: string;
  title: string;
  subtitle?: string;
  right?: string;
  badge?: { text: string; tone: 'good' | 'warn' | 'bad' | 'neutral' };
}

export interface ModuleData {
  stats?: Stat[];
  sections: { title: string; items: ModuleItem[] }[];
  /** Optional note shown at the bottom, e.g. "Pay fees in the Parent Portal". */
  footnote?: string;
}

export interface AppNotification {
  id: string;
  title: string;
  body: string;
  date: string;
  module?: string;
  unread?: boolean;
}
