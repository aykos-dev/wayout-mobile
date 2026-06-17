# Outway Mobile (Expo / React Native)

## What It Does
Customer-facing mobile app for booking and reviewing guided tours. Travelers search tours, join interests, receive review reminders, and share feedback with photos.

**Status:** Deprioritized as of 2026-06-16 (primary focus is web + admin + backend).

---

## Tech Stack

| Component | Choice |
|-----------|--------|
| **Framework** | Expo SDK ~52.0, React Native 0.76 (New Architecture enabled: Fabric + JSI, Hermes engine) |
| **Navigation** | React Navigation 6 — `createNativeStackNavigator` + `createBottomTabNavigator` (no Expo Router) |
| **State** | Zustand 5 (auth, settings, catalog) + TanStack React Query 5 |
| **Styling** | React Native StyleSheet (no Tailwind/NativeWind) |
| **Animation** | Reanimated 3 (worklet-driven, UI-thread) |
| **Lists** | @shopify/flash-list 1.7 |
| **Images** | expo-image 2.0 |
| **Maps** | react-native-maps 1.18 |
| **Notifications** | expo-notifications (local scheduling) |
| **i18n** | i18next + react-i18next (uz, en, ru) |
| **HTTP** | axios 1.7 + fetch (raw for multipart uploads) |
| **Storage** | @react-native-async-storage/async-storage 1.23 (no SecureStore currently) |

---

## Package Manager
**pnpm** (confirmed via README and pnpm-lock.yaml present)

---

## Exact Commands (from package.json)
```json
{
  "start": "expo start",
  "ios": "expo run:ios",
  "android": "expo run:android",
  "web": "expo start --web",
  "typecheck": "tsc --noEmit",
  "build:test": "tsc --project tsconfig.test.json",
  "test:logic": "npm run build:test && node --test test/*.test.mjs",
  "lint": "eslint . --ext .ts,.tsx"
}
```
**No EAS Build config** (no eas.json found; builds are manual/local).

---

## Folder Structure
```
mobile/
├── src/
│   ├── api/              # API client, queries, mutations, mappers
│   │   ├── client.ts     # fetch + error handling, API_BASE_URL logic
│   │   ├── booktrip.ts   # useOrganizationsQuery, useToursQuery, useTourQuery, useMyInterestsQuery, etc.
│   │   ├── auth.ts       # quickRegister
│   │   ├── types.ts      # ApiTour, ApiOrganization, ApiAuthResponse, etc.
│   │   └── mappers.ts    # API → domain type transformations
│   ├── screens/          # 10 screens (see below)
│   ├── components/       # UI components (PhotoCarousel, TourCard, ReviewsSection, etc.)
│   ├── navigation/       # root-navigator (stack + tabs)
│   ├── state/            # Zustand stores (auth, catalog, settings, storage helpers)
│   ├── lib/              # Query client, auth hook, i18n, notifications, media upload, tour utils
│   ├── theme/            # colors.ts
│   ├── data/             # Static data
│   └── types.ts          # Domain types (Tour, TourReview, TourFilters, TravelerProfile, etc.)
├── App.tsx               # Root; hydrates auth/catalog/settings; registers notification handlers
├── index.ts              # Entry point
├── app.json              # Expo config (SDK 52, bundle ID uz.booktrip.app, plugins for localization + image-picker + notifications)
├── package.json
└── tsconfig.json
```

**No app/ (Expo Router) folder** — pure React Navigation.

---

## API Endpoints
Base: `${EXPO_PUBLIC_API_BASE_URL}` or computed from dev host (default: `http://localhost:3000/v1`)

**Public (no token):**
- `GET /organizations` → list of operators
- `GET /tours` → search/filter tours (query params: destination, dateFrom, dateTo, priceMin, priceMax, categories[], difficulty, durationMax, durationMin, sort, q, page, limit)
- `GET /tours/{tourId}` → tour detail
- `GET /tours/featured` → curated hero tours (limit param)
- `GET /tours/this-weekend` → weekend rail (days, limit)
- `GET /tours/for-you` → personalized rail (categories[], limit)
- `GET /tours/{tourId}/reviews` → tour reviews
- `GET /organizations/{orgId}` → operator detail

**Auth required (Bearer token):**
- `POST /auth/quick-register` (body: fullName, phone, email?) → { accessToken, user }
- `GET /auth/me` → current user profile
- `GET /users/me/interests` → my tour interests (status: pending | cancelled)
- `POST /tours/{tourId}/interest` (body: { selectedDepartureDate? }) → join tour
- `DELETE /tours/{tourId}/interest` → cancel interest
- `GET /tours/{tourId}/review/eligibility` → { canReview, finished, hasJoined, existingReviewId }
- `POST /tours/{tourId}/review` (body: { rating, body, photoUrls? }) → submit review
- `POST /tours/{tourId}/view` → bump view count (fire-and-forget)
- `POST /media/upload` (multipart FormData, files[]) → { urls[] }

---

## Navigation Structure
- **Root Navigator** (Stack): conditional on `hasCompletedOnboarding`
  - **Onboarding** → name, phone, category prefs, budget
  - **MainTabs** (Bottom Tabs):
    - **Home** → featured hero, weekend rail, for-you rail, category filter
    - **Search** → full-text search + bottom-sheet filters (categories, difficulty, duration, price, sort)
    - **MyTours** → upcoming/past tabs + review nudge banner
    - **Settings** → profile edit, prefs, language switch
  - **TourDetail** → photo carousel, details, itinerary, map, reviews, booking bar
  - **JoinTour** (modal) → confirm interest (name/phone pre-filled), select departure date, schedule reminder
  - **WriteReview** (modal) → star rating, comment (required), up to 5 photos
  - **Organizations** → org grid
  - **OrganizationDetail** → operator profile + tours grid

---

## Auth & Token Storage
- **Flow:** First-run onboarding → `quickRegister(name, phone, email?)` → Bearer token in `Authorization: Bearer {token}` header
- **Storage:** AsyncStorage (key: `booktrip.auth.v2`), stores `{ hasCompletedOnboarding, profile: TravelerProfile, accessToken }`
- **State:** Zustand store (`useAuth`, mobile/src/state/auth.ts)
- **Hydration:** `App.tsx` calls `useAuth.hydrate()` on mount
- **No SecureStore** — tokens are in plain AsyncStorage (not encrypted)

---

## Environment Variables
- **`EXPO_PUBLIC_API_BASE_URL`** — override default base URL
  - Dev fallback: auto-detect from Expo dev server host, or `http://10.0.2.2:3000/v1` (Android) / `http://localhost:3000/v1` (iOS)
  - Read from: env var → app.json `extra.apiBaseUrl` → computed default
- Set via:
  - `.env.local` → `EXPO_PUBLIC_API_BASE_URL=...`
  - `app.json` → `expo.extra.apiBaseUrl`

---

## EAS Build
**Not configured.** No `eas.json` file. Builds are local/manual via `expo run:ios` / `expo run:android`.

---

## Notable Patterns & Gotchas

1. **New Architecture (Fabric + JSI):** app.json has `"newArchEnabled": true`. Hermes is the JS engine.
2. **No SecureStore:** Tokens stored in plain AsyncStorage. For production, consider `expo-secure-store`.
3. **Multipart uploads:** `uploadReviewPhotos()` uses raw `fetch` + FormData (not axios) and intentionally **does NOT set Content-Type** — React Native's fetch fills in the multipart boundary.
4. **Notification re-prompting:** If user denies notification permission, the app re-asks on cold-open every 30s until granted (via `subscribeToForegroundPrompt()`).
5. **Deep-link handling for review reminders:** Local notifications tap into `TourDetail` with `openReview: true` route param; uses polling fallback if nav not ready on cold-start.
6. **Fire-and-forget view tracking:** `POST /tours/{tourId}/view` doesn't invalidate cache; errors swallowed.
7. **Category preference storage:** Client-side only; server doesn't yet store `preferredCategories`, so `For-You` rail uses local user prefs.

---

## Conventions
- **File naming:** kebab-case screens (e.g., `JoinTourScreen.tsx`), PascalCase components
- **API calls:** Wrapped in TanStack Query hooks with consistent cache keys (e.g., `['tours', params]`, `['auth', 'me']`)
- **State:** Zustand stores with `getState()` for sync access and auto-subscribe in React
- **Error handling:** `ApiError` class with status code and body
- **Colors:** Defined in `theme/colors.ts` (teal/primary: `#20B26B`, dark mode not implemented)
- **i18n:** `hydrateI18n()` loads on app startup; UI must call `useTranslation()` hook
