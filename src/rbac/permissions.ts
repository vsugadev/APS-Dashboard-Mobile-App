import type { Role } from '../types';

/**
 * Every capability in the app. Screens and widgets check these,
 * never the role name directly, so access rules live in one place.
 */
export type Permission =
  | 'school.stats.view' // school-wide KPIs
  | 'attendance.school.view' // whole-school attendance
  | 'attendance.class.view' // attendance for the user's own classes
  | 'users.view' // every account in the system (admin)
  | 'staff.view' // staff directory
  | 'students.view' // student lists (own classes for teachers)
  | 'classes.view' // classes taught / enrolled
  | 'grades.own.view' // own grades (student)
  | 'grades.class.view' // grades for own classes (teacher)
  | 'homework.view'
  | 'reports.view'
  | 'announcements.view'
  | 'timetable.view'
  | 'children.view' // parent: only their own linked children
  | 'portal.dashboard.open' // open the APS Dashboard website
  | 'portal.parent.open'; // open the Parent Portal website

export const ROLE_PERMISSIONS: Record<Role, readonly Permission[]> = {
  admin: [
    'school.stats.view',
    'attendance.school.view',
    'users.view',
    'staff.view',
    'students.view',
    'classes.view',
    'reports.view',
    'announcements.view',
    'portal.dashboard.open',
    'portal.parent.open',
  ],
  hm: [
    'school.stats.view',
    'attendance.school.view',
    'staff.view',
    'students.view',
    'classes.view',
    'reports.view',
    'announcements.view',
    'portal.dashboard.open',
  ],
  vp: [
    'school.stats.view',
    'attendance.school.view',
    'staff.view',
    'students.view',
    'classes.view',
    'reports.view',
    'announcements.view',
    'portal.dashboard.open',
  ],
  teacher: [
    'attendance.class.view',
    'students.view',
    'classes.view',
    'grades.class.view',
    'homework.view',
    'announcements.view',
    'timetable.view',
    'portal.dashboard.open',
  ],
  student: [
    'classes.view',
    'grades.own.view',
    'homework.view',
    'announcements.view',
    'timetable.view',
    'portal.dashboard.open',
  ],
  parent: [
    'children.view',
    'grades.own.view', // grades of their own children only — server must scope it
    'homework.view',
    'announcements.view',
    'portal.parent.open',
  ],
};

export function can(role: Role | undefined | null, permission: Permission): boolean {
  if (!role) return false;
  return ROLE_PERMISSIONS[role]?.includes(permission) ?? false;
}

export function canAny(role: Role | undefined | null, permissions: Permission[]): boolean {
  return permissions.some((p) => can(role, p));
}

/**
 * Which modules each role can open (Modules tab). The server must apply the same rules
 * and scope the data (e.g. a teacher's attendance = own classes, a parent's = own children).
 */
const ALL: Role[] = ['admin', 'hm', 'vp', 'teacher', 'student', 'parent'];
const LEADERS: Role[] = ['admin', 'hm', 'vp'];

export const MODULE_ACCESS = {
  attendance: ALL,
  grades: ['admin', 'hm', 'vp', 'teacher', 'student', 'parent'],
  'report-cards': ['admin', 'hm', 'vp', 'student', 'parent'],
  homework: ['teacher', 'student', 'parent'],
  timetable: ['teacher', 'student', 'parent'],
  exams: ALL,
  calendar: ALL,
  announcements: ALL,
  messages: ALL,
  fees: ['admin', 'hm', 'student', 'parent'],
  library: ['admin', 'teacher', 'student'],
  transport: ['admin', 'hm', 'vp', 'student', 'parent'],
  leave: ['admin', 'hm', 'vp', 'teacher', 'parent'],
  discipline: ['admin', 'hm', 'vp', 'teacher', 'parent'],
  cafeteria: ALL,
  documents: ALL,
  staff: [...LEADERS, 'teacher'],
  students: [...LEADERS, 'teacher'],
  users: ['admin'],
  admissions: ['admin', 'hm'],
  reports: LEADERS,
  'audit-log': ['admin'],
} as const satisfies Record<string, readonly Role[]>;

export type ModuleId = keyof typeof MODULE_ACCESS;

export function canOpenModule(role: Role | undefined | null, id: string): boolean {
  const roles = (MODULE_ACCESS as Record<string, readonly Role[]>)[id];
  return !!role && !!roles && roles.includes(role);
}

/** Which bottom tabs each role sees. A tab not listed here is hidden and its route is blocked. */
export const TAB_ACCESS = {
  index: ['admin', 'hm', 'vp', 'teacher', 'student', 'parent'],
  classes: ['admin', 'hm', 'vp', 'teacher', 'student'],
  children: ['parent'],
  modules: ['admin', 'hm', 'vp', 'teacher', 'student', 'parent'],
  notifications: ['admin', 'hm', 'vp', 'teacher', 'student', 'parent'],
  profile: ['admin', 'hm', 'vp', 'teacher', 'student', 'parent'],
  // Hidden from the tab bar, opened from the Modules screen:
  people: ['admin', 'hm', 'vp', 'teacher'],
  reports: ['admin', 'hm', 'vp'],
  'module/[id]': ['admin', 'hm', 'vp', 'teacher', 'student', 'parent'],
} as const satisfies Record<string, readonly Role[]>;

export type TabName = keyof typeof TAB_ACCESS;

export function canSeeTab(role: Role | undefined | null, tab: TabName): boolean {
  return !!role && (TAB_ACCESS[tab] as readonly Role[]).includes(role);
}
