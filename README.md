# Clear Energy — 3-App Take-Home

## Setup

```bash
npm install                       # installs all 3 apps + shared package (npm workspaces)
npm run mock-api                  # starts json-server on :4000 (bound to 0.0.0.0)
# in separate terminals:
npm run customer                  # expo start (apps/customer)
npm run driver                    # expo start (apps/driver)
npm run admin                     # expo start (apps/admin-mobile)
npm test                          # runs the shared package's vitest suite
```

Open each Expo dev server in Expo Go (Android) or an emulator.

## Base URL

`packages/shared/src/api/client.ts` reads the API base URL from an env var instead of
hardcoding it:

```ts
const BASE_URL = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:4000';
```

Each app's `.env` (`apps/customer/.env`, `apps/driver/.env`, `apps/admin-mobile/.env`) sets:

```
EXPO_PUBLIC_API_URL=http://10.0.2.2:4000
```

`10.0.2.2` is the Android emulator's alias for the host machine's `localhost` — the emulator
can't reach `localhost:4000` directly since that resolves to itself, not the dev machine.
On iOS simulator, `localhost` works fine. On a physical device, use your machine's LAN IP instead.

After changing any `.env`, restart Metro with `expo start -c` (env vars are baked in at bundle
time, so a hot reload won't pick up the change).

## AI usage

- Used an AI coding assistant to scaffold the monorepo structure (package.json/tsconfig/metro
  config across `apps/*` and `packages/shared`), draft the initial `OrderCard` and screen
  components, and write the `formatPaise` unit tests.
- Also used it to debug an Android-emulator networking issue: `client.ts` was hardcoded to
  `http://localhost:4000` instead of reading `EXPO_PUBLIC_API_URL`, so the app couldn't reach
  `json-server` on the host machine — fixed with AI assistance, verified with `adb shell curl`.
- Accepted as-is: config boilerplate, the money formatter.
- Edited: `OrderCard` prop shape (discriminated union instead of one big optional-props
  interface), API client error handling (`AbortError` passthrough, then the base-URL fix).
- Discarded: an early draft that duplicated types per-app before consolidating into
  `packages/shared/src/types/order.ts`.
