# Campus Delivery — Mobile App Scaffold (Expo / React Native)

This folder is a starter for the native mobile apps (iOS + Android).

## Quick Start

```bash
cd mobile
npx create-expo-app@latest . --template blank-typescript
npm install
npx expo start
```

Or if you prefer a pre-configured structure, copy the files below into a fresh Expo project.

## Recommended Structure

```
mobile/
  app/                 # Expo Router screens
    (auth)/
    (customer)/
    (vendor)/
    (rider)/
  components/
  lib/
    api.ts             # Shared API client pointing to your Vercel backend
    auth.ts
  store/
  constants/
  assets/
```

## Connect to Backend

Set in `app.config.ts` or `.env`:

```
EXPO_PUBLIC_API_URL=https://your-campus-delivery.vercel.app
```

Then use `fetch(`${process.env.EXPO_PUBLIC_API_URL}/api/...`)` for all calls.

## Suggested Libraries

- `expo-router` — file-based navigation
- `expo-secure-store` — token storage
- `@tanstack/react-query` — data fetching
- `zustand` — cart / local state
- `react-native-maps` — campus map
- `expo-location` — rider GPS
- `socket.io-client` or `pusher-js` — real-time

## Priority Screens

1. Login / Register
2. Customer: Home → Vendor → Cart → Order tracking
3. Rider: Available jobs → Active delivery + map
4. Vendor: Incoming orders + status buttons

The web app at the root of this monorepo already has all the API routes the mobile app needs.
