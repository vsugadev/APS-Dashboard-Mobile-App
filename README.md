# APS Dashboard Mobile App

An iOS and Android app (React Native + Expo) for the APS Dashboard and Parent Portal. Each role sees only its own screens and data:

Bottom tabs: **Home · Classes (or My Children for parents) · Modules · Alerts · Profile**. The **Modules** tab shows only the modules the signed-in role may open:

| Module | Admin | HM | VP | Teacher | Student | Parent |
|---|:-:|:-:|:-:|:-:|:-:|:-:|
| Attendance | ✓ school | ✓ school | ✓ school | ✓ own classes | ✓ own | ✓ own children |
| Grades | ✓ | ✓ | ✓ | ✓ gradebook | ✓ own | ✓ children |
| Report Cards | ✓ | ✓ | ✓ | | ✓ | ✓ |
| Homework | | | | ✓ | ✓ | ✓ |
| Timetable | | | | ✓ | ✓ | ✓ |
| Exams & Results | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| Calendar & Events | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| Notice Board | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| Messages | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| Documents | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| Fees & Payments | ✓ summary | ✓ summary | | | ✓ own | ✓ own |
| Library | ✓ | | | ✓ | ✓ | |
| Transport | ✓ | ✓ | ✓ | | ✓ | ✓ |
| Cafeteria Menu | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| Behavior | ✓ | ✓ | ✓ | ✓ | | ✓ |
| Leave | ✓ staff | ✓ staff | ✓ staff | ✓ own | | ✓ absence notes |
| Staff Directory | ✓ | ✓ | ✓ | ✓ | | |
| Students | ✓ | ✓ | ✓ | ✓ own classes | | |
| User Accounts | ✓ | | | | | |
| Admissions | ✓ | ✓ | | | | |
| Reports & Analytics | ✓ | ✓ | ✓ | | | |
| Audit Log | ✓ | | | | | |

`PROMPT.md` is the master prompt/spec for this project. Update it whenever the app changes.

## Run it

**Easiest:** double-click a launcher in Finder:

| File | What it does |
|---|---|
| `Run iOS.command` | Installs packages if needed, opens the iOS Simulator, runs the app (needs Xcode) |
| `Run Android.command` | Starts your Android emulator if none is running, runs the app (needs Android Studio + a virtual device) |
| `APS Dashboard.command` | Menu: iOS, Android, web browser, your phone (Expo Go), build an installable Android APK, build iOS for TestFlight |

If macOS says the file "can't be opened", right-click it, choose **Open**, then **Open** again (only needed the first time). From Terminal: `./scripts/aps.sh ios`, `android`, `web`, `phone`, `build-android` or `build-ios`.

**Manually:**

```bash
npm install --legacy-peer-deps
cp .env.example .env
npx expo start
```
In `.env`, set your URLs, or leave `EXPO_PUBLIC_USE_MOCK=true` for demo data. Then scan the QR code with Expo Go, or press `i` / `a` for a simulator. If `.npmrc` is missing, create it with `echo "legacy-peer-deps=true" > .npmrc`.

In demo mode you can sign in as `admin`, `hm`, `vp`, `teacher`, `student` or `parent` with the password `demo`. The login screen also has one-tap buttons for each role.

Checks: `npm run typecheck`.

### Test in a web browser

```bash
npx expo start --web
```
This opens http://localhost:8081. Use the browser's device toolbar (Chrome: Cmd+Option+I, then Cmd+Shift+M) to view it at phone size. The web version uses `localStorage` instead of the phone's secure storage. Use it for quick testing only; the store apps are the real product.

## Configure

| Setting (`.env` / `eas.json`) | Purpose |
|---|---|
| `EXPO_PUBLIC_API_URL` | Base URL of your existing school system API |
| `EXPO_PUBLIC_USE_MOCK` | `true` = demo data, `false` = real API |
| `EXPO_PUBLIC_DASHBOARD_URL` | APS Dashboard website (opened in-app) |
| `EXPO_PUBLIC_PARENT_PORTAL_URL` | Parent Portal website (opened in-app) |

- **Who can see what:** `src/rbac/permissions.ts`. This is the only file to edit when you change access.
- **Your server's role names → app roles:** `SERVER_ROLE_MAP` in `src/config.ts`.
- **Endpoint paths:** `src/api/http.ts`.
- **Bundle ID / package name:** `org.aps.dashboard` in `app.json`. Change it before your first store build, because it can't be changed afterwards.

## API contract (existing school system)

All requests send `Authorization: Bearer <token>`. **The server must enforce these same role rules.** The app only hides data from roles that shouldn't see it; it does not secure that data.

| Method | Path | Allowed roles | Response |
|---|---|---|---|
| POST | `/auth/login` `{username,password}` | all | `{ token, user: {id,name,email,role,schoolName?,className?} }` |
| GET | `/auth/me` | all | `user` |
| POST | `/auth/logout` | all | — |
| GET | `/dashboard/school-stats` | admin, hm, vp | `[{label,value,hint?,tone?}]` |
| GET | `/dashboard/my-stats` | teacher, student, parent | same |
| GET | `/announcements` | all | `[{id,title,body,date,author}]` |
| GET | `/people?scope=users\|staff\|students` | users: admin · staff: admin/hm/vp · students: admin/hm/vp/teacher (teacher = own classes) | `[{id,name,role,detail?,status?}]` |
| GET | `/classes` | admin/hm/vp all · teacher own · student enrolled | `[{id,name,subject,room?,time?,teacher?,studentCount?,attendanceToday?}]` |
| GET | `/grades` | student own · teacher own classes · parent own children | `[{id,subject,grade,percent,term}]` |
| GET | `/homework` | teacher, student, parent | `[{id,subject,title,due,status}]` |
| GET | `/reports` | admin, hm, vp | `[{id,title,period,summary,metrics?}]` |
| GET | `/timetable` | teacher, student | `[{id,day,time,subject,room,teacher?}]` |
| GET | `/parent/children` | parent | `[{id,name,className,attendance,average,homeworkDue}]` |
| GET | `/modules/{id}` | per module table above; data scoped to the user | `{ stats?: Stat[], sections: [{ title, items: [{id,title,subtitle?,right?,badge?:{text,tone}}] }], footnote? }` |
| GET | `/notifications` | all | `[{id,title,body,date,module?,unread?}]` |

Module ids: `attendance, grades, report-cards, homework, timetable, exams, calendar, announcements, messages, documents, fees, library, transport, cafeteria, discipline, leave, staff, students, users, admissions, reports, audit-log`. (`staff`, `students`, `users` use `/people`; `reports` uses `/reports`.)

A 401 response signs the user out. A 403 response shows "You do not have access".

## Publish to the App Store and Google Play

Full step-by-step guide: **[docs/DEPLOYMENT.md](docs/DEPLOYMENT.md)**. It covers accounts, icons, EAS builds, TestFlight, Play internal testing, store listings, privacy forms, review and updates.

## Project layout

```
src/app/                 routes (Expo Router)
  _layout.tsx            auth gate: login vs app
  login.tsx
  (app)/_layout.tsx      role-filtered bottom tabs
  (app)/index.tsx        Home → role dashboard
  (app)/classes.tsx  children.tsx  modules.tsx  notifications.tsx  profile.tsx
  (app)/module/[id].tsx  one screen that renders any module
  (app)/people.tsx  reports.tsx   opened from Modules
src/modules/registry.ts  module catalog (title, icon, group)
src/dashboards/          one dashboard per role
src/rbac/permissions.ts  roles → permissions, tabs, MODULE_ACCESS
src/api/                 SchoolApi interface, HTTP client, demo data
src/auth/                session (SecureStore) + AuthContext
src/components/          UI kit, portal links, permission guard
```

## Build the iOS app locally with Xcode
Double-click **Build iOS (Xcode).command** (or choose 7 in `APS Dashboard.command`). It checks Xcode, downloads the iOS Simulator runtime if missing, installs CocoaPods with Homebrew if missing, then runs `npx expo run:ios` and opens the app in the Simulator. Sign in with `admin` / `demo`.
