# Mortgage Loan Approver Frontend

Expo / React Native frontend for the mortgage loan approver MVP.

## Current Flow

1. User signs in with Supabase Auth.
2. Authenticated user lands on the upload page.
3. User selects bank statement documents.
4. Submit shows a processing screen.
5. A placeholder score determines `Eligible` or `Needs review`.

## Scripts

```powershell
npm run start
npm run web
npm run android
npm run ios
npx tsc --noEmit
```

## Environment

Keep local config in `.env`:

```env
EXPO_PUBLIC_SUPABASE_URL=...
EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY=...
```

Only `EXPO_PUBLIC_*` values belong in client code. Never expose Supabase service-role keys in this app.
