import { USE_MOCK } from '../config';
import { HttpSchoolApi } from './http';
import { MockSchoolApi } from './mock';
import type { SchoolApi } from './types';

let token: string | null = null;
let unauthorizedHandler: () => void = () => {};

export function setApiToken(t: string | null) { token = t; }
export function onUnauthorized(fn: () => void) { unauthorizedHandler = fn; }

export const api: SchoolApi = USE_MOCK
  ? new MockSchoolApi(() => token)
  : new HttpSchoolApi(() => token, () => unauthorizedHandler());

export * from './types';
