import type {
  Announcement, AppNotification, Child, ClassSection, ModuleData, GradeItem, Homework, Person, ReportItem, Stat, TimetableSlot, User,
} from '../types';

export interface LoginResult {
  token: string;
  user: User;
}

export type PeopleScope = 'users' | 'staff' | 'students';

/**
 * Everything the app reads from the school system.
 * The server MUST enforce the same role rules — the app only hides what a role may not see.
 */
export interface SchoolApi {
  login(username: string, password: string): Promise<LoginResult>;
  me(): Promise<User>;
  logout(): Promise<void>;

  getSchoolStats(): Promise<Stat[]>;
  getMyStats(): Promise<Stat[]>;
  getAnnouncements(): Promise<Announcement[]>;
  getPeople(scope: PeopleScope): Promise<Person[]>;
  getClasses(): Promise<ClassSection[]>;
  getGrades(): Promise<GradeItem[]>;
  getHomework(): Promise<Homework[]>;
  getReports(): Promise<ReportItem[]>;
  getTimetable(): Promise<TimetableSlot[]>;
  /** Parent Portal: only the children linked to the signed-in parent. */
  getChildren(): Promise<Child[]>;
  /** Display-only content of one module, already scoped to the signed-in user by the server. */
  getModule(id: string): Promise<ModuleData>;
  getNotifications(): Promise<AppNotification[]>;
}

export class ApiError extends Error {
  constructor(message: string, public status?: number) {
    super(message);
    this.name = 'ApiError';
  }
}

export class ForbiddenError extends ApiError {
  constructor(message = 'You do not have access to this information.') {
    super(message, 403);
    this.name = 'ForbiddenError';
  }
}

export class UnauthorizedError extends ApiError {
  constructor(message = 'Your session has expired. Please sign in again.') {
    super(message, 401);
    this.name = 'UnauthorizedError';
  }
}
