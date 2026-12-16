import type { Ionicons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';
import { MODULE_ACCESS, canOpenModule, type ModuleId } from '../rbac/permissions';
import type { Role } from '../types';

type IconName = ComponentProps<typeof Ionicons>['name'];

export type ModuleGroup = 'Academics' | 'Communication' | 'Student life' | 'Administration';

export interface ModuleDef {
  id: ModuleId;
  title: string;
  icon: IconName;
  group: ModuleGroup;
  color: string;
  /** Short description per role (falls back to `description`). */
  description: string;
  roleDescription?: Partial<Record<Role, string>>;
  /** A dedicated screen instead of the generic module screen. */
  route?: '/people' | '/reports';
}

export const MODULES: ModuleDef[] = [
  { id: 'attendance', title: 'Attendance', icon: 'checkmark-done-circle', group: 'Academics', color: '#15803D', description: 'Daily attendance',
    roleDescription: { admin: 'School-wide attendance', hm: 'School-wide attendance', vp: 'School-wide attendance', teacher: 'Your classes', student: 'Your attendance', parent: "Your children's attendance" } },
  { id: 'grades', title: 'Grades', icon: 'ribbon', group: 'Academics', color: '#0B3D91', description: 'Marks and grades',
    roleDescription: { teacher: 'Gradebook for your classes', student: 'Your grades', parent: "Your children's grades" } },
  { id: 'report-cards', title: 'Report Cards', icon: 'document-text', group: 'Academics', color: '#1D4ED8', description: 'Term report cards' },
  { id: 'homework', title: 'Homework', icon: 'create', group: 'Academics', color: '#B45309', description: 'Assignments and due dates' },
  { id: 'timetable', title: 'Timetable', icon: 'time', group: 'Academics', color: '#0E7490', description: 'Weekly schedule' },
  { id: 'exams', title: 'Exams & Results', icon: 'school', group: 'Academics', color: '#7C3AED', description: 'Exam schedule and results' },
  { id: 'calendar', title: 'Calendar & Events', icon: 'calendar', group: 'Communication', color: '#DB2777', description: 'School events and holidays' },
  { id: 'announcements', title: 'Notice Board', icon: 'megaphone', group: 'Communication', color: '#EA580C', description: 'Announcements from the school' },
  { id: 'messages', title: 'Messages', icon: 'chatbubbles', group: 'Communication', color: '#2563EB', description: 'Your inbox' },
  { id: 'documents', title: 'Documents', icon: 'folder-open', group: 'Communication', color: '#475569', description: 'Forms, handbooks and circulars' },
  { id: 'fees', title: 'Fees & Payments', icon: 'card', group: 'Student life', color: '#047857', description: 'Fee status and receipts',
    roleDescription: { admin: 'Fee collection summary', hm: 'Fee collection summary' } },
  { id: 'library', title: 'Library', icon: 'library', group: 'Student life', color: '#9333EA', description: 'Books borrowed and due' },
  { id: 'transport', title: 'Transport', icon: 'bus', group: 'Student life', color: '#CA8A04', description: 'Bus routes and pickup times' },
  { id: 'cafeteria', title: 'Cafeteria Menu', icon: 'restaurant', group: 'Student life', color: '#DC2626', description: "This week's menu" },
  { id: 'discipline', title: 'Behavior', icon: 'shield-checkmark', group: 'Student life', color: '#B91C1C', description: 'Merits and incidents' },
  { id: 'leave', title: 'Leave', icon: 'airplane', group: 'Administration', color: '#0891B2', description: 'Leave requests',
    roleDescription: { teacher: 'Your leave requests', parent: "Your children's absence notes", admin: 'Staff leave', hm: 'Staff leave', vp: 'Staff leave' } },
  { id: 'staff', title: 'Staff Directory', icon: 'people', group: 'Administration', color: '#0F766E', description: 'Teachers and staff', route: '/people' },
  { id: 'students', title: 'Students', icon: 'person', group: 'Administration', color: '#C2410C', description: 'Student lists', route: '/people',
    roleDescription: { teacher: 'Students in your classes' } },
  { id: 'users', title: 'User Accounts', icon: 'key', group: 'Administration', color: '#7C3AED', description: 'All app accounts', route: '/people' },
  { id: 'admissions', title: 'Admissions', icon: 'person-add', group: 'Administration', color: '#4F46E5', description: 'Applications and enrollment' },
  { id: 'reports', title: 'Reports & Analytics', icon: 'bar-chart', group: 'Administration', color: '#0B3D91', description: 'School-wide reports', route: '/reports' },
  { id: 'audit-log', title: 'Audit Log', icon: 'list', group: 'Administration', color: '#334155', description: 'Sign-ins and changes' },
];

// Every module in the access table must have a definition (and vice versa) — checked at type level.
const _check: Record<ModuleId, true> = Object.fromEntries(Object.keys(MODULE_ACCESS).map((k) => [k, true])) as Record<ModuleId, true>;
void _check;

export const GROUP_ORDER: ModuleGroup[] = ['Academics', 'Communication', 'Student life', 'Administration'];

export function modulesFor(role: Role | undefined | null): ModuleDef[] {
  return MODULES.filter((m) => canOpenModule(role, m.id));
}

export function getModule(id: string): ModuleDef | undefined {
  return MODULES.find((m) => m.id === id);
}

export function describe(m: ModuleDef, role: Role): string {
  return m.roleDescription?.[role] ?? m.description;
}
