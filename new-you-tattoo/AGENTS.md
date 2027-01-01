# Working on this app
- Expo SDK 58, Expo Router (`src/app`), TypeScript. Expo changes between releases: check https://docs.expo.dev/versions/v58.0.0/ before using an API. Install native packages with `npx expo install`.
- No `ios/` or `android/` folders: native settings live in `app.config.ts`.
- All data goes through `src/lib/api.ts`. With no Supabase settings it uses `src/lib/demo.ts` (sample data).
- Security lives in `supabase/migrations`, never in the client. Add a migration, and add a check to `supabase/tests/rls_test.sql`.
- Legal content is in `src/content/guide.ts`. Change it only with the official source open, then update `VERIFIED_ON`. Never state a New You price, discount or refund term that the owner has not supplied.
- Before finishing: `npm run typecheck && npm run lint && npm test && npm run test:db`. The browser walkthroughs are in `tests/*.cjs`.
