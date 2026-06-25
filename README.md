# Anatolic

**Gym Planner + AI Nutritionist** — a mobile-first Expo app with a futuristic, Claude-inspired premium UI.

## Features

- **Onboarding** — Stats, goals, training preferences, diet, and optional account creation
- **Smart Gym Planner** — Rule-based weekly plans; AI personalization when signed in
- **Live Workouts** — Start sessions with 30/45/60 min targets, standard or superset mode, set tracking, and resume
- **Customize Plan** — Refresh week, apply day templates, or deep personalize with AI (signed-in users)
- **AI Nutritionist** — Live chat via Supabase Edge Functions when signed in; offline mock for guests
- **Cloud Sync** — Profile, workout schedule, and chat history sync to Supabase (signed-in users)
- **Notifications** — Active workout updates when backgrounded; meal and pre/post-workout nutrition reminders
- **Profile** — Edit stats, theme, account sign-in, notification schedule, view macro targets

## Tech Stack

- Expo SDK 54 + React Native + TypeScript
- expo-router, AsyncStorage, expo-notifications
- **Supabase** — Auth, PostgreSQL + RLS, Edge Functions (Groq/Gemini proxy)
- Fraunces + Hanken Grotesk fonts

## Getting Started

```bash
npm install
cp .env.example .env.local
# Fill in EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_ANON_KEY in .env.local
npx expo start
```

Use Expo Go SDK 54 for quick previews. For **notifications**, use a **development build** (see below). If LAN fails, try `npx expo start --tunnel --clear`.

## Development Build (notifications + full native APIs)

Expo Go disables `expo-notifications` in this app. Use a **development build** to test meal reminders, workout notifications, and OAuth.

### Option A — EAS cloud build (recommended on Windows)

1. Install EAS CLI and log in:
   ```bash
   npm install -g eas-cli
   eas login
   ```

2. Link the project (adds `extra.eas.projectId` to `app.json`):
   ```bash
   eas init
   ```

3. Push env vars from `.env.local` to EAS (one-time):
   ```bash
   eas env:create development --name EXPO_PUBLIC_SUPABASE_URL --value "https://your-project.supabase.co" --visibility plaintext --environment development
   eas env:create development --name EXPO_PUBLIC_SUPABASE_ANON_KEY --value "your-anon-key" --visibility sensitive --environment development
   ```

4. Build and install the dev client:
   ```bash
   npm run build:dev:android
   ```
   When the build finishes, open the link on your phone and install the `.apk`.

5. Start Metro for the dev client:
   ```bash
   npm run start:dev
   ```
   Open **Anatolic** (not Expo Go) on your phone.

### Dev build won't connect to Metro?

Your terminal showed Metro at `http://192.168.x.x:8081` but the phone couldn't reach it. This is a **network** issue, not a broken app.

**Recommended fix — phone hotspot (no USB needed):**

1. On your phone: turn on **Mobile Hotspot**.
2. On your PC: connect Wi‑Fi to that hotspot.
3. Run `npm run start:dev` (use `--lan`, not plain `expo start`).
4. Open the **Anatolic dev build** on your phone (same hotspot).
5. Scan the QR code, or on the dev launcher tap **Enter URL manually** and type the URL from the terminal, e.g. `http://10.x.x.x:8081`.

**If hotspot still fails, try tunnel:**
```bash
npm run start:dev:tunnel
```

**USB option (requires Android Platform Tools):**

1. Install [Android Platform Tools](https://developer.android.com/tools/releases/platform-tools) and add `adb` to your PATH.
2. Connect phone via USB, enable USB debugging.
3. Run:
   ```bash
   adb reverse tcp:8081 tcp:8081
   npm run start:dev:localhost
   ```

**Windows Firewall:** Allow **Node.js** on private networks when prompted, or add an inbound rule for TCP port **8081**.

**After changing `app.json` Android settings** (e.g. `usesCleartextTraffic`), rebuild the dev client:
```bash
$env:EAS_NO_VCS=1; npm run build:dev:android
```

### Option B — Local build (Android Studio required)

```bash
npx expo run:android
npm run start:dev
```

### Testing notifications

1. Open the **development build** app (not Expo Go).
2. Grant notification permission when prompted (or after **Start Workout**).
3. **Workout:** start a session, background the app — you should see active workout updates.
4. **Meals:** Profile → Notifications — enable meal reminders.

## Supabase Setup

### 1. Create a project

1. Create a project at [supabase.com](https://supabase.com)
2. Copy **Project URL** and **anon public key** into `.env.local`

### 2. Run the database migration

Apply `supabase/migrations/001_initial_schema.sql` via the Supabase SQL Editor or CLI:

```bash
npx supabase db push
```

This creates `profiles`, `weekly_schedules`, `chat_messages`, `notification_prefs`, `workout_completions`, `ai_usage` with RLS policies.

### 3. Deploy Edge Functions

Set secrets in Supabase Dashboard → Edge Functions → Secrets (never in the mobile app):

| Secret | Purpose |
|--------|---------|
| `GROQ_API_KEY` | Groq API key for nutrition + workout AI |
| `GEMINI_API_KEY` | Optional Gemini fallback |
| `AI_PROVIDER` | `groq` (default) or `gemini` |

Deploy functions:

```bash
npx supabase functions deploy nutrition-chat
npx supabase functions deploy generate-workout-plan
```

### 4. Enable Auth providers (optional)

In Supabase Dashboard → Authentication → Providers, enable Email, Google, and/or Apple as needed.

#### Email confirmation (mobile app)

Supabase defaults **Site URL** to `http://localhost:3000`, which breaks confirmation links on your phone. Fix this:

1. Go to **Authentication → URL Configuration**
2. Set **Site URL** to: `anatolic://auth/callback`
3. Add these **Redirect URLs**:
   - `anatolic://auth/callback`
   - `anatolic://**`
   - `exp://127.0.0.1:8081/--/auth/callback` (local dev)
4. Open the confirmation email **on your phone** (not desktop) and tap the link — it should open the Anatolic app.

**Already signed up with a broken localhost link?** In Supabase Dashboard → **Authentication → Users**, open your user and mark the email as confirmed. Then sign in in the app.

**Dev shortcut:** Authentication → Providers → Email → disable **Confirm email** to skip verification during testing.

#### Google Sign-In setup

1. **Google Cloud Console** — create OAuth 2.0 credentials (Web application type).
2. Add authorized redirect URI from Supabase Dashboard → Authentication → Providers → Google (copy the callback URL shown there).
3. Copy **Client ID** and **Client Secret** into Supabase Google provider settings.
4. In Supabase → Authentication → URL Configuration, add redirect URLs:
   - `anatolic://auth/callback`
   - `exp://127.0.0.1:8081/--/auth/callback` (local dev)
5. For Android release builds, add your app **SHA-1** fingerprint in Google Cloud (from `eas credentials` or `keytool -list -v -keystore ...`).
6. Test in the **development build** (not Expo Go) via onboarding Account step or Profile → Sign in.

### 5. Verify Edge Functions

After deploying functions and setting `GROQ_API_KEY`:

```bash
npx supabase functions list
```

Sign in on the app, then open **Nutrition** chat or **Planner → Deep Personalize**. If you see a friendly error about deployment or secrets, re-check Dashboard → Edge Functions → Secrets.

Quick local test (replace JWT with a signed-in session access token):

```bash
curl -X POST "https://YOUR_PROJECT.supabase.co/functions/v1/nutrition-chat" \
  -H "Authorization: Bearer YOUR_JWT" \
  -H "Content-Type: application/json" \
  -d '{"messages":[{"role":"user","content":"Hi"}],"profile":null}'
```

## Macro Targets

Daily nutrition targets use **trainer-informed wellness presets** (not bodybuilding extremes):

| Factor | Effect |
|--------|--------|
| Base protein | ~1.7 g/kg maintain (e.g. 75 kg → ~128 g) |
| Cut / bulk | Slight protein bump on cut; carbs shift down (cut) or up (bulk) |
| Endurance / athletic body goals | Higher carb share |
| Age 50+ | +0.1 g/kg protein |
| Active / very active | +0.1 g/kg protein; more carbs |

Fat stays at least 0.6 g/kg or ~25–30% of calories. Carbs fill remaining calories based on goal and training focus.

Sources: NHS balanced diet, ISSN/ACSM general sports nutrition, WHO protein guidelines. **Not medical advice.**

Existing profiles recalculate macros on next load via `normalizeProfile`.

## Auth Model

| Mode | Storage | AI |
|------|---------|-----|
| **Guest** | Local AsyncStorage only | Mock nutrition + rule-based plans |
| **Signed in** | Hybrid local cache + Supabase sync | Live AI via Edge Functions |

On first sign-in, local profile, schedule, and chat are merged to the cloud if cloud rows are empty.

## Notifications

Anatolic uses **local notifications** (not push). On first **Start Workout**, the app requests permission.

| Type | Behavior |
|------|----------|
| Active workout | When the app is backgrounded during a session, shows current exercise, next move, and time remaining |
| Meal reminders | Daily breakfast, lunch, and dinner prompts (default 8:00, 12:30, 19:00) |
| Pre-workout fuel | Daily reminder before typical training time |
| Post-workout recovery | One-time reminder after you complete a live session |

Configure toggles in **Profile → Notifications** or **Nutrition → bell icon**.

> **Expo Go:** Notifications are intentionally disabled (`notificationsCompat.ts`). Use a **development build** — see [Development Build](#development-build-notifications--full-native-apis) above.

## Smart Workout Planner

After onboarding, Anatolic generates a weekly plan based on:

| Preference | Effect |
|------------|--------|
| Days/week | 3 = full body, 4 = upper/lower, 5–6 = push/pull/legs |
| Experience | Adjusts sets and reps |
| Equipment | Filters exercises (full gym, home, bodyweight) |
| Goal | Cut/bulk volume tweaks |

Open **Customize** in Planner to refresh the week, apply a template, or **Deep Personalize** with AI (requires sign-in).

## Security

- Only the **anon key** belongs in the client — never the service role key
- Groq/Gemini API keys live only in Edge Function secrets
- RLS ensures users can only access their own rows
- Edge Functions validate JWT on every AI request
- `ai_usage` table enforces daily rate limits (50 nutrition messages, 10 plan generations)

## Project Structure

```
app/                  # expo-router screens
src/features/         # Profile, workouts, nutrition, auth
src/storage/          # AsyncStorage + Supabase hybrid repos
src/services/         # aiProxy (Edge Function client)
src/lib/supabase.ts   # Supabase client singleton
supabase/
  migrations/         # PostgreSQL schema + RLS
  functions/          # nutrition-chat, generate-workout-plan
```
