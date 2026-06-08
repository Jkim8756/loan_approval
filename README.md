# Mortgage Loan Approver

This project is an early-stage mortgage loan eligibility app scaffold. It reuses the Project01 Expo/Supabase authentication foundation and starts the borrower flow with bank-statement upload, processing, and preliminary result screens.

## Current Scope

- Supabase Auth login/sign-up/session handling
- Protected app home route
- Bank statement file selection on web
- Mock processing/loading state
- Placeholder eligibility score and result view

## Planned Pipeline

1. User uploads bank statement documents.
2. Files are stored in S3.
3. S3 upload triggers a Lambda OCR job.
4. OCR output is normalized and ingested into the database.
5. A scoring job calculates eligibility.
6. The web app displays the result.

For now, OCR, storage, ingestion, and scoring are mocked in the frontend so the basic user flow can be built first.

## Project Structure

```text
Project03_Mortgage Loan Approver/
  Frontend/   # Expo / React Native app
  docs/       # Project notes
```

## Run The Frontend

```powershell
cd Frontend
npm install
npm run web
```

The frontend expects Supabase public environment variables in `Frontend/.env`.

```env
EXPO_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your-supabase-publishable-key
```

Do not commit service-role keys, database passwords, or other private secrets.
