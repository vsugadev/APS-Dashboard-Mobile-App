import { API_URL, REQUEST_TIMEOUT_MS, mapServerRole } from '../config';
import type { User } from '../types';
import { ApiError, ForbiddenError, UnauthorizedError, type LoginResult, type PeopleScope, type SchoolApi } from './types';

type TokenGetter = () => string | null;

/**
 * Client for your existing school system.
 * Endpoint paths are listed in README.md ("API contract"). Change them here if yours differ.
 */
export class HttpSchoolApi implements SchoolApi {
  constructor(private getToken: TokenGetter, private onUnauthorized: () => void) {}

  private async request<T>(path: string, init: RequestInit = {}): Promise<T> {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
    const token = this.getToken();
    try {
      const res = await fetch(`${API_URL}${path}`, {
        ...init,
        signal: controller.signal,
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
          ...(init.headers ?? {}),
        },
      });
      if (res.status === 401) {
        this.onUnauthorized();
        throw new UnauthorizedError();
      }
      if (res.status === 403) throw new ForbiddenError();
      if (!res.ok) {
        let message = `Request failed (${res.status})`;
        try {
          const body = await res.json();
          if (body?.message) message = String(body.message);
        } catch {}
        throw new ApiError(message, res.status);
      }
      if (res.status === 204) return undefined as T;
      return (await res.json()) as T;
    } catch (e) {
      if (e instanceof ApiError) throw e;
      if ((e as Error)?.name === 'AbortError') throw new ApiError('The server took too long to respond.');
      throw new ApiError('Could not reach the school server. Check your connection.');
    } finally {
      clearTimeout(timer);
    }
  }

  private normalizeUser(raw: any): User {
    const role = mapServerRole(raw?.role);
    if (!role) throw new ForbiddenError('Your account role is not enabled for this app.');
    return {
      id: String(raw.id),
      name: String(raw.name ?? raw.fullName ?? ''),
      email: String(raw.email ?? ''),
      role,
      schoolName: raw.schoolName ?? raw.school ?? undefined,
      className: raw.className ?? raw.class ?? undefined,
    };
  }

  async login(username: string, password: string): Promise<LoginResult> {
    const data = await this.request<{ token: string; user: any }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    });
    if (!data?.token) throw new ApiError('Login response did not include a token.');
    return { token: data.token, user: this.normalizeUser(data.user) };
  }

  async me(): Promise<User> {
    return this.normalizeUser(await this.request<any>('/auth/me'));
  }

  async logout(): Promise<void> {
    try {
      await this.request('/auth/logout', { method: 'POST' });
    } catch {}
  }

  getSchoolStats() { return this.request<any>('/dashboard/school-stats'); }
  getMyStats() { return this.request<any>('/dashboard/my-stats'); }
  getAnnouncements() { return this.request<any>('/announcements'); }
  getPeople(scope: PeopleScope) { return this.request<any>(`/people?scope=${scope}`); }
  getClasses() { return this.request<any>('/classes'); }
  getGrades() { return this.request<any>('/grades'); }
  getHomework() { return this.request<any>('/homework'); }
  getReports() { return this.request<any>('/reports'); }
  getTimetable() { return this.request<any>('/timetable'); }
  getChildren() { return this.request<any>('/parent/children'); }
  getModule(id: string) { return this.request<any>(`/modules/${encodeURIComponent(id)}`); }
  getNotifications() { return this.request<any>('/notifications'); }
}
