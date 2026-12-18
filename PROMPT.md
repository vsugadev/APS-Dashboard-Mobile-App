# APS Dashboard Mobile App: Master Prompt

> A living, reusable prompt for this project. Paste it into Claude (or any AI assistant) to rebuild, extend or review the app.
> **Keep it updated:** each time a feature, role, permission or endpoint changes, update the matching section and add a line to the changelog at the bottom.

---

## 1. Generic prompt (copy from here)

You are a senior React Native engineer. Build and maintain the **APS Dashboard Mobile App**, a school dashboard app for **iOS (Apple App Store)** and **Android (Google Play Store)**.

**Tech stack**
- React Native + Expo (SDK 58), TypeScript (strict), Expo Router (file-based routes in `src/app/`)
- `expo-secure-store` for the session token (iOS Keychain / Android Keystore)
- `expo-web-browser` to open the existing web portals inside the app
- EAS Build and EAS Submit to publish to both stores (`eas.json`)

**Roles (6). Each role sees only its own data and screens.**
| Role | Code | Sees |
|---|---|---|
| Administrator | `admin` | School KPIs, all user accounts, staff, students, all classes, reports, announcements, APS Dashboard + Parent Portal links |
| Head Master | `hm` | School KPIs, staff, students, all classes, reports, announcements, APS Dashboard link |
| Vice Principal | `vp` | Same as Head Master |
| Teacher | `teacher` | Own classes, own students, class attendance, grading queue, timetable, homework, announcements, APS Dashboard link |
| Student | `student` | Own timetable, classes, grades, homework, announcements, APS Dashboard link |
| Parent | `parent` | Parent Portal: only their own linked children (attendance, average, homework due), children's grades/homework, announcements, Parent Portal link |

**Access rules**
- All access rules live in one file: `src/rbac/permissions.ts` (`ROLE_PERMISSIONS`, `TAB_ACCESS`). UI code checks permissions, never role names.
- Tabs a role can't use are hidden **and** their routes are blocked (`Tabs.Protected`).
- The display is read-only and role-based. The app must never show data outside the role's scope.
- The **server must enforce the same rules**. The app only hides data and is not a security boundary.
- The role is re-checked with the server (`/auth/me`) every time the app launches. A 401 response signs the user out.

**Portals**
- "APS Dashboard" opens `EXPO_PUBLIC_DASHBOARD_URL` (admin, HM, VP, teacher, student).
- "Parent Portal" opens `EXPO_PUBLIC_PARENT_PORTAL_URL` (parent, admin).
- Both open in the in-app browser (SFSafariViewController / Chrome Custom Tabs).

**Backend: existing school system API**
- Base URL: `EXPO_PUBLIC_API_URL`. Bearer token auth.
- Server role names map to app roles in `src/config.ts` → `SERVER_ROLE_MAP` (e.g. `principal`/`headmaster` → `hm`, `guardian` → `parent`).
- With `EXPO_PUBLIC_USE_MOCK=true` (or no API URL), the app uses demo data with logins `admin`, `vp`, `hm`, `teacher`, `student`, `parent` (password `demo`).

| Method | Path | Roles | Returns |
|---|---|---|---|
| POST | `/auth/login` | all | `{ token, user }` |
| GET | `/auth/me` | all | `user` |
| POST | `/auth/logout` | all | — |
| GET | `/dashboard/school-stats` | admin, hm, vp | `Stat[]` |
| GET | `/dashboard/my-stats` | teacher, student, parent | `Stat[]` |
| GET | `/announcements` | all | `Announcement[]` |
| GET | `/people?scope=users\|staff\|students` | admin (users), admin/hm/vp (staff), admin/hm/vp/teacher (students; teacher = own classes only) | `Person[]` |
| GET | `/classes` | admin, hm, vp (all); teacher (own); student (enrolled) | `ClassSection[]` |
| GET | `/grades` | student (own), teacher (own classes), parent (own children) | `GradeItem[]` |
| GET | `/homework` | teacher, student, parent | `Homework[]` |
| GET | `/reports` | admin, hm, vp | `ReportItem[]` |
| GET | `/timetable` | teacher, student | `TimetableSlot[]` |
| GET | `/parent/children` | parent | `Child[]` |
| GET | `/modules/{id}` | per MODULE_ACCESS, scoped to the user | `ModuleData` (stats, sections of items, footnote) |
| GET | `/notifications` | all | `AppNotification[]` |

The data shapes are defined in `src/types.ts`.

**Screens (bottom tabs, max 5 per role)**
- **Home**: a role-specific dashboard (`src/dashboards/*`) with Quick access tiles, stat tiles, today's items, announcements and portal buttons
- **Classes** (all roles except parent) / **My Children** (parent only: the Parent Portal)
- **Modules**: a grid of every module the role may open, grouped Academics / Communication / Student life / Administration
- **Alerts**: notifications; tapping one opens its module
- **Profile**: account details, role badge, portal links, sign out
- Hidden routes opened from Modules: `people` (staff/students/users), `reports`, `module/[id]` (one generic display-only screen for every other module)

**Modules (22): access in `MODULE_ACCESS` (`src/rbac/permissions.ts`), catalog in `src/modules/registry.ts`**
| Module | Roles |
|---|---|
| attendance, exams, calendar, announcements (Notice Board), messages, documents, cafeteria | all 6 |
| grades | admin, hm, vp, teacher (gradebook), student (own), parent (children) |
| report-cards | admin, hm, vp, student, parent |
| homework, timetable | teacher, student, parent |
| fees | admin, hm (summary), student, parent (own) |
| library | admin, teacher, student |
| transport | admin, hm, vp, student, parent |
| discipline (Behavior) | admin, hm, vp, teacher, parent |
| leave | admin, hm, vp (staff leave), teacher (own), parent (absence notes) |
| staff, students | admin, hm, vp, teacher (own students) |
| admissions | admin, hm |
| reports | admin, hm, vp |
| users, audit-log | admin |

**Quality bar**
- `npx tsc --noEmit` must pass. `npx expo export` must bundle for iOS, Android and web (`npx expo start --web` for browser testing).
- Support light and dark mode, safe areas, pull-to-refresh, and clear loading, error and empty states.
- Store bundle IDs are `org.aps.dashboard` (iOS and Android). Version and build numbers are managed by EAS (`autoIncrement`).

**Launchers (macOS):** `Run iOS.command`, `Run Android.command`, `Build iOS (Xcode).command`, `APS Dashboard.command` (menu) → `scripts/aps.sh [ios|android|web|phone|build-android|build-ios|build-ios-local]`. `build-ios-local` builds the native iOS app with Xcode (`npx expo run:ios`, CocoaPods) and runs it in the iOS Simulator; the generated `ios/` and `android/` folders are git-ignored.

**Deployment:** follow `docs/DEPLOYMENT.md` (EAS build/submit, TestFlight, Play internal testing, store listings, privacy forms).

**When you change anything:** update this PROMPT.md (roles table, API table, screens) and the README, then add a changelog line.

---

## 2. Open questions / to confirm
- Real base URLs for the school API, the APS Dashboard website and the Parent Portal website
- Whether the existing backend is the `APS-Dashboard-Azure` project, and its actual endpoint paths and role names
- Login method: username/password (current), or SSO (Microsoft Entra ID / Google) via `expo-auth-session`
- Whether parents can see the APS Dashboard too, or only the Parent Portal
- Whether push notifications (announcements, absences) are needed; Alerts is currently an in-app list
- Final bundle ID (currently `org.aps.dashboard`), app icon, privacy policy URL
- Which modules write data (e.g. submit leave, reply to messages, pay fees); all modules are currently display-only

---

## 3. Changelog
- 2026-12-16: Initial version. Expo + TypeScript app with roles admin, VP, HM, teacher and student, role-based dashboards, an existing-API client with demo mode, and EAS store config.
- 2026-12-16: Added the **Parent** role and Parent Portal (My Children tab), plus in-app links to the **APS Dashboard** and **Parent Portal** websites.
- 2026-12-16: Added web support (`react-dom`, `react-native-web`) for testing in a browser.
- 2026-12-16: Added **22 role-based modules** (Modules tab), the **Alerts** tab, Home Quick access, `/modules/{id}` and `/notifications` endpoints, and `docs/DEPLOYMENT.md` (App Store + Play Store steps).
- 2026-12-16: Added double-click launchers for iOS, Android and the menu (`scripts/aps.sh`), including cloud builds of an installable Android APK and iOS for TestFlight.
- 2026-12-18: Added `Build iOS (Xcode).command` / `scripts/aps.sh build-ios-local` (menu option 7): a local native iOS build with Xcode into the Simulator. `ios/` and `android/` are now git-ignored.
