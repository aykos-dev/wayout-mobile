# BookTrip Mobile

React Native app built with Expo SDK 52, New Architecture (Fabric + JSI), Hermes engine.

## Stack

| Layer | Choice |
|-------|--------|
| Framework | Expo SDK 52, React Native 0.76 (New Arch) |
| Navigation | React Navigation 6 — native-stack + bottom-tabs |
| State | Zustand 5 (auth, settings, catalog) + TanStack Query 5 |
| Animations | Reanimated 3 (worklet-driven, UI-thread) |
| Lists | FlashList (Shopify) |
| Images | expo-image (memory + disk cache) |
| Maps | react-native-maps 1.18 |
| Notifications | expo-notifications (local scheduling) |
| i18n | i18next + react-i18next (uz/en/ru) |

## Setup

```bash
pnpm install
pnpm start          # Expo dev server (Metro)
pnpm ios            # Run on iOS simulator
pnpm android        # Run on Android emulator
```

Requires a running backend at `http://localhost:3000`. Configure via `EXPO_PUBLIC_API_BASE_URL` env var or `app.json > extra.apiBaseUrl`.

## Screens

| Screen | Route | Description |
|--------|-------|-------------|
| Home | `MainTabs > Home` | Sectioned discovery feed — Featured hero, This Weekend, For You rails, category filter |
| Search | `MainTabs > Search` | Full-text search + filter bottom sheet (categories, difficulty, duration, price, sort) |
| My Tours | `MainTabs > MyTours` | Upcoming / Past tabs with review nudge banner |
| Settings | `MainTabs > Settings` | Profile edit, category prefs, budget, language switch |
| Tour Detail | `TourDetail` | Photo carousel, key info, itinerary, meeting-point map, reviews section, sticky booking bar |
| Join Tour | `JoinTour` (modal) | Confirm interest with name/phone, schedules review reminder |
| Write Review | `WriteReview` (modal) | Star rating + comment (required) + up to 5 photos |
| Org Detail | `OrganizationDetail` | Operator profile + tours grid |
| Onboarding | `Onboarding` | First-run setup (name, phone, preferences) |

## Scripts

```bash
pnpm typecheck      # tsc --noEmit
pnpm lint           # ESLint
pnpm start          # Expo dev server
pnpm ios            # iOS simulator
pnpm android        # Android emulator
```
