# Deploying APS Dashboard to the App Store and Google Play

This guide takes the app from your Mac to both stores using **EAS** (Expo Application Services). EAS builds and signs the app in the cloud, so you don't need Android Studio, and you don't need Xcode except for the iOS Simulator.

> Paste commands one block at a time. Don't paste lines that start with `#`: the Mac's zsh terminal doesn't treat them as comments.

---

## Step 0 — Accounts (do these first; approval can take days)

| Account | Cost | Notes |
|---|---|---|
| **Apple Developer Program**: developer.apple.com/programs/enroll | $99/year | Enroll as an **Organization** so the store shows the school or district name, not a person. This needs a **D-U-N-S number** (free from Dun & Bradstreet, can take up to 2 weeks). Accredited schools, government bodies and nonprofits can apply for a **fee waiver**. |
| **Google Play Console**: play.google.com/console/signup | $25 one time | Choose an **Organization** account (also needs a D-U-N-S number). New **personal** accounts must run a closed test with at least 12 testers for 14 days before they can publish to production; organization accounts skip this. |
| **Expo account**: expo.dev/signup | Free tier is enough to start | Used by EAS to build and submit. |

You will also need:
- A **privacy policy URL**, published on the school website. Both stores require one. Say what data the app shows (names, grades, attendance), that it doesn't sell data or show ads, and who to contact.
- A **support URL** or email.
- **Review accounts** on your *real* server: one login per role you want reviewers to check (at least one staff and one parent login). Apple and Google sign in to test the app. Production builds use real data, not the demo logins.

---

## Step 1 — Get the app ready for release

1. **App identity.** In `app.json`:
   - `name`: the name under the icon (currently "APS Dashboard").
   - `ios.bundleIdentifier` and `android.package`: currently `org.aps.dashboard`. Change it now to your organization's reversed domain, e.g. `org.yourdistrict.apsdashboard`. **It can't be changed after the first upload.**
   - `version`: `1.0.0` for the first release. Build numbers increase automatically (`autoIncrement` in `eas.json`).
2. **Icon and splash.** Replace the placeholder images in `assets/`:
   - `icon.png`: 1024×1024 PNG, no transparency, no rounded corners (the stores add them).
   - `android-icon-foreground.png`, `android-icon-background.png`, `android-icon-monochrome.png`: 1024×1024 Android adaptive icon layers.
   - `splash-icon.png`: your logo; the background color is set in `app.json` (`#0B3D91`).
3. **Production settings.** In `eas.json`, under `build.production.env`:
   ```json
   "EXPO_PUBLIC_API_URL": "https://<your real API>/v1",
   "EXPO_PUBLIC_DASHBOARD_URL": "https://<your APS Dashboard site>",
   "EXPO_PUBLIC_PARENT_PORTAL_URL": "https://<your Parent Portal site>",
   "EXPO_PUBLIC_USE_MOCK": "false"
   ```
4. **Server.** Make sure your API is live over **HTTPS**, implements the endpoints in `README.md` (including `/modules/{id}` and `/notifications`), and returns **403** for anything a role must not see.
5. **Test** on a real phone (README → "Run it") with the real server, signing in as each role.

---

## Step 2 — Set up EAS (once)

```bash
cd "/Users/aps-info-admin/PycharmProjects/APS Dashboard Mobile App"
npm install -g eas-cli
eas login
eas init
```
`eas init` creates the project on expo.dev and writes `extra.eas.projectId` into `app.json`. Commit that change.

---

## Step 3 — iOS: App Store

### 3a. Create the app record
1. Go to **appstoreconnect.apple.com → Apps → + → New App**.
2. Fill in: Platform **iOS**, Name **APS Dashboard** (must be unique on the store), Primary language, the bundle ID from `app.json` (register it under Certificates, IDs & Profiles first if it isn't listed), and an SKU (any internal code, e.g. `aps-dashboard-ios`).
3. Open the app and copy its **Apple ID** (a number under App Information). In `eas.json`, set `submit.production.ios`:
   - `ascAppId`: that number
   - `appleId`: your Apple account email
   - `appleTeamId`: from developer.apple.com → Membership

### 3b. Build and upload
```bash
eas build -p ios --profile production
```
The first time, EAS asks you to sign in to Apple and offers to **create the distribution certificate and provisioning profile**. Answer **Yes**; EAS stores them for you. The build takes about 15–30 minutes.

```bash
eas submit -p ios --latest
```
This uploads the build to App Store Connect. After Apple processes it (5–30 minutes), it appears under **TestFlight**.

### 3c. Test with TestFlight
- **TestFlight → Internal Testing:** add up to 100 staff with App Store Connect access. They install the **TestFlight** app and test right away, with no review.
- **External Testing:** up to 10,000 testers by email or public link. The first build needs a short beta review (about a day).

### 3d. Store listing (App Store tab)
- **Screenshots:** iPhone 6.9" (1320×2868), and **iPad 13" (2064×2752)**, required because `supportsTablet` is on. Take them in the iOS Simulator (iPhone 16 Pro Max / iPad Pro 13") with **Cmd+S**. If you don't want to support iPad, set `"supportsTablet": false` before building.
- **Text:** subtitle (30 characters), description, keywords (100 characters), support URL, marketing URL (optional).
- **Category:** Education.
- **Age rating:** complete the questionnaire (likely 4+).
- **App Privacy:** declare the data collected. Typically: Contact Info (name, email), Other User Content / education records, User ID; all **linked to the user**, **not used for tracking**, used for **App Functionality**.
- **App Review Information:** the review login(s) from Step 0, plus a note such as: *"Accounts are issued by the school; there is no self sign-up. Use the attached parent and teacher logins."*
- **Export compliance:** already answered in `app.json` (`ITSAppUsesNonExemptEncryption: false`, standard HTTPS only).

### 3e. Submit
Under **App Store → iOS App → version 1.0**, pick the build, then **Add for Review → Submit**. Review usually takes 1–3 days. Choose **manual release** if you want to pick the launch day.

---

## Step 4 — Android: Google Play

### 4a. Create the app
**Play Console → Create app**: App name **APS Dashboard**, language, **App**, **Free**, and accept the declarations.

### 4b. First build (must be uploaded manually once)
```bash
eas build -p android --profile production
```
The first time, EAS offers to **generate an Android keystore**. Answer **Yes**; EAS stores it. The build produces an **.aab** file; download it from the link EAS prints.

In Play Console: **Test and release → Testing → Internal testing → Create new release**. Accept **Play App Signing**, upload the `.aab`, add release notes, then **Save → Review → Start rollout**. Add testers' Google emails under **Testers** and share the opt-in link.

> Google's API can't create the very first release, which is why this one upload is manual. After it, `eas submit` works.

### 4c. Automate later uploads
1. **Google Cloud Console** (the project linked to Play Console): create a **service account** and download its **JSON key**.
2. **Play Console → Users and permissions → Invite new users**: add the service account email with *Release* permissions for this app.
3. Save the key as `secrets/play-service-account.json` in the project. It's git-ignored, so never commit it.
4. From then on:
```bash
eas build -p android --profile production
eas submit -p android --latest
```
This uploads to the **internal** track (set in `eas.json`). Change `"track"` to `"production"` when you're ready to submit straight to production.

### 4d. App content (Policy → App content); all are required
- **Privacy policy:** your URL.
- **App access:** "All or some functionality is restricted", plus your review logins and instructions.
- **Ads:** No.
- **Content rating:** complete the IARC questionnaire (category: Education/Reference).
- **Target audience and content:** choose age groups carefully. If you include **under 13**, the app must follow Google's **Families policy** (no ads SDKs, a privacy policy suitable for children); the app has no ads or tracking, so this is fine. If students are 13+, select 13+ groups only.
- **Data safety:** data collected: Name, Email, User IDs, other info (grades, attendance). Encrypted in transit: **Yes**. Shared with third parties: **No**. Users can request deletion through the school: describe this.
- **Government apps:** answer Yes only if a public school district publishes the app.

### 4e. Store listing (Grow → Store presence → Main store listing)
- App icon 512×512 PNG; **feature graphic 1024×500**.
- At least 2 phone screenshots (taken on an emulator or a phone). 7" and 10" tablet screenshots are recommended.
- Short description (80 characters) and full description (4,000 characters).
- Category: **Education**. Contact email (required) and website.

### 4f. Go to production
**Test and release → Production → Create new release**. Promote the tested build from Internal testing (or upload a new one), choose countries, then **Review → Start rollout to Production**. A personal account must first finish the 12-tester / 14-day closed test. The first review takes from a few hours to about 7 days.

---

## Step 5 — Releasing updates

1. Change the code, then raise `version` in `app.json` (e.g. `1.0.1` for fixes or `1.1.0` for features).
2. Build and submit both platforms:
```bash
eas build -p all --profile production
eas submit -p ios --latest
eas submit -p android --latest
```
3. In App Store Connect, create the new version, attach the build and submit. In Play Console, promote the release.

**Optional: instant fixes without store review (EAS Update).** For changes to JavaScript only (screens, text, logic; no new native packages), you can push over-the-air updates. One-time setup:
```bash
npx expo install expo-updates
eas update:configure
```
Rebuild and release once with that included. After that:
```bash
eas update --branch production --message "Fix attendance label"
```

---

## Checklist before you press Submit

- [ ] Final bundle ID / package name set (can't change later)
- [ ] Real icon, splash, app name
- [ ] Production API and portal URLs in `eas.json`, `EXPO_PUBLIC_USE_MOCK=false`
- [ ] Server enforces role access (403) and works over HTTPS
- [ ] Privacy policy and support URLs live
- [ ] Review logins work on the production server
- [ ] Tested on a real iPhone and Android phone for every role
- [ ] Screenshots: iPhone 6.9", iPad 13" (or tablet support turned off), Android phone, feature graphic
- [ ] App Privacy (Apple) and Data safety (Google) answers match what the app actually shows
- [ ] Target audience / Families policy decided for students under 13
