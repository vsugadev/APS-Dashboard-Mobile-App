import type { Role } from './types';

export const API_URL = (process.env.EXPO_PUBLIC_API_URL ?? '').replace(/\/+$/, '');

/** Demo data is used when no API URL is set, or when EXPO_PUBLIC_USE_MOCK=true. */
export const USE_MOCK = process.env.EXPO_PUBLIC_USE_MOCK === 'true' || API_URL === '';

/**
 * Your school system may name roles differently (e.g. "Principal", "HeadMaster", "Faculty").
 * Map every server-side role string to one of the five app roles here. Unknown roles are rejected at login.
 */
export const SERVER_ROLE_MAP: Record<string, Role> = {
  admin: 'admin',
  administrator: 'admin',
  superadmin: 'admin',
  vp: 'vp',
  vice_principal: 'vp',
  'vice principal': 'vp',
  viceprincipal: 'vp',
  hm: 'hm',
  headmaster: 'hm',
  head_master: 'hm',
  'head master': 'hm',
  principal: 'hm',
  teacher: 'teacher',
  faculty: 'teacher',
  staff_teacher: 'teacher',
  student: 'student',
  learner: 'student',
  pupil: 'student',
  parent: 'parent',
  guardian: 'parent',
};

export function mapServerRole(raw: unknown): Role | null {
  if (typeof raw !== 'string') return null;
  return SERVER_ROLE_MAP[raw.trim().toLowerCase()] ?? null;
}

export const REQUEST_TIMEOUT_MS = 15000;

/** Your existing web portals, opened inside the app with the in-app browser. */
export const PORTALS = {
  dashboard: {
    title: 'APS Dashboard',
    url: process.env.EXPO_PUBLIC_DASHBOARD_URL ?? 'https://dashboard.your-school.example',
  },
  parent: {
    title: 'Parent Portal',
    url: process.env.EXPO_PUBLIC_PARENT_PORTAL_URL ?? 'https://parents.your-school.example',
  },
} as const;
