# HB Plus Authentication

A cross-platform authentication application built using Expo, React Native and Supabase. Sign-in is restricted to `@hbplus.fit` accounts.

## Tech Stack

- React Native (Expo)
- React Native Web
- Supabase Authentication
- Google OAuth
- Admin and User roles

## Getting Started

Install dependencies:

```bash
npm install
```

Create a `.env.local` file in the project root:

```env
EXPO_PUBLIC_SUPABASE_URL=
EXPO_PUBLIC_SUPABASE_ANON_KEY=
```

Configure Google authentication in Supabase:

1. Open Authentication → Providers.
2. Enable Google.
3. Add your Google OAuth credentials.
4. Configure the required redirect URLs.
5. Keep Google sign-in enabled; the app validates the organization domain after OAuth.

Run `supabase/schema.sql` in the Supabase SQL editor to apply domain policies and create the private `user_roles` table. After the `admin@hbplus.fit` account has signed in once, run the Admin assignment statement at the end of that SQL file. Other accounts default to the User role. Role changes are managed in Supabase, not from the client.

Google is the only real sign-in method. In development builds only, enter one of the emails below to preview the Admin or User dashboard UI. This email-only check does not verify a Google account, create a Supabase session, or grant access to backend data.

| Role | Development test email |
| --- | --- |
| Admin | `admin@hbplus.fit` |
| User | `user@hbplus.fit` |

## Redirect URLs

- Web: `http://localhost:8081`
- Expo: `hbplus-auth:/`

Configure the corresponding URLs in Supabase Authentication settings and Google Cloud OAuth settings.

## Run the Application

```bash
npm run web
npm run android
npm run ios
```

## Domain Restriction and Roles

Only users with an email address ending in `@hbplus.fit` are permitted to access the application.

The app's allowed domain is configured in `src/config/domain.ts`. Supabase RLS policies enforce the same restriction. The `user_roles` table stores Admin/User assignments and allows each signed-in user to read only their own role.