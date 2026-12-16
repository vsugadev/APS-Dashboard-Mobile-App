# APS Dashboard Mobile App

An iOS and Android app (React Native + Expo) for the APS Dashboard and Parent Portal. Each role sees only its own screens and data:

| Role | Home dashboard | Tabs |
|---|---|---|
| Administrator | School KPIs, user accounts, reports, announcements, both portals | Home · Classes · People · Reports · Profile |
| Head Master / Vice Principal | School KPIs, attendance by class, staff on leave, reports | Home · Classes · People · Reports · Profile |
| Teacher | Own stats, today's classes, announcements | Home · Classes · People (own students) · Profile |
| Student | Attendance, average, today's timetable, homework | Home · Classes (+ grades) · Profile |
| Parent | Parent Portal: own children only, homework, announcements | Home · My Children · Profile |

`PROMPT.md` is the master prompt/spec for this project. Update it whenever the app changes.

## Run it

```bash
npm install --legacy-peer-deps   # or create .npmrc containing: legacy-peer-deps=true
cp .env.example .env          # set your URLs, or leave EXPO_PUBLIC_USE_MOCK=true
npx expo start                # scan the QR code with Expo Go, or press i / a for a simulator
```

In demo mode you can sign in as `admin`, `hm`, `vp`, `teacher`, `student` or `parent` with the password `demo`. The login screen also has one-tap buttons for each role.

Checks: `npm run typecheck`.

### Test in a web browser

```bash
npx expo start --web          # or: npm run web — opens http://localhost:8081
```
Use the browser's device toolbar (Chrome: Cmd+Option+I, then Cmd+Shift+M) to view it at phone size. The web version uses `localStorage` instead of the phone's secure storage. Use it for quick testing only; the store apps are the real product.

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

A 401 response signs the user out. A 403 response shows "You do not have access".

## Publish to the App Store and Google Play

Prerequisites: an **Apple Developer Program** account ($99/year) and a **Google Play Console** account ($25 one-time). An organization account is recommended for a school.

```bash
npm i -g eas-cli
eas login
eas init                          # links the project and writes the projectId into app.json
eas build -p android --profile preview      # test APK to install on phones
eas build -p ios --profile production       # signed iOS build (EAS manages certificates)
eas build -p android --profile production   # signed .aab for Play
eas submit -p ios --latest                  # uploads to App Store Connect / TestFlight
eas submit -p android --latest              # uploads to Play (internal track)
```

1. Edit `eas.json`: set the production `EXPO_PUBLIC_*` URLs and your Apple ID, `ascAppId` and `appleTeamId`. Put the Google Play service account JSON at `secrets/play-service-account.json` (this folder is git-ignored).
2. **App Store Connect:** create the app with bundle ID `org.aps.dashboard`. Add a privacy policy URL, the App Privacy answers (name, email, education records; linked to the user; not used for tracking) and a **demo login for Apple review**. Then test via TestFlight and submit.
3. **Play Console:** create the app and complete Data safety, Content rating and Target audience (if students under 13 use the app, Families policy rules apply). The first upload must be done manually or through the internal track. Then promote internal → closed → production.
4. Ship JS-only fixes without a store review: `eas update --branch production`.

## Project layout

```
src/app/                 routes (Expo Router)
  _layout.tsx            auth gate: login vs app
  login.tsx
  (app)/_layout.tsx      role-filtered bottom tabs
  (app)/index.tsx        Home → role dashboard
  (app)/classes.tsx  children.tsx  people.tsx  reports.tsx  profile.tsx
src/dashboards/          one dashboard per role
src/rbac/permissions.ts  roles → permissions → tabs
src/api/                 SchoolApi interface, HTTP client, demo data
src/auth/                session (SecureStore) + AuthContext
src/components/          UI kit, portal links, permission guard
```
