# PRD.md

# Cross-Platform Authentication Application

## 1. Project Overview

Build a simple, secure, cross-platform application using **React Native and React Native for Web**.

The application allows users to sign in with Google. Access is restricted to users whose email addresses belong to a specific organization domain.

**Example:**

- `aman@hbplus.fit` → Login Allowed
- `aman@gmail.com` → Access Restricted

The same codebase must work on Android, iOS, and Web.

## 2. Project Objectives

1. Implement Google Authentication.
2. Allow Google login only from the specified email domain.
3. Prevent unauthorized users from accessing the dashboard.
4. Provide a dashboard with Admin and User roles.
5. Implement logout functionality.
6. Maintain authentication state across application screens.

## 3. Technology Stack

| Technology       | Purpose                               |
| ---------------- | ------------------------------------- |
| React Native     | Frontend application                  |
| React Native Web | Web platform support                  |
| Google OAuth 2.0 | Google account authentication         |
| Supabase         | Authentication and session management |

**Allowed Domain:** `hbplus.fit`

The allowed domain should be configurable from a single configuration file.

## 4. Application Features

### 4.1 Login Page

- Display application name and a simple welcome message.
- Provide a Google Sign-In button.
- Allow users to authenticate using their Google accounts.
- In development builds only, provide email-only demo checks for Admin and User UI testing.
- Show a loading indicator during authentication.
- Display appropriate error messages.

### 4.2 Google Authentication

When the user clicks the Google Sign-In button:

1. Redirect the user to Google Authentication.
2. Allow the user to select their Google account.
3. Receive the authenticated user information through Supabase.
4. Retrieve the user's email address.
5. Validate the email domain.

### 4.3 Email Domain Validation

The application must verify whether the Google-authenticated user's email belongs to the allowed domain. Development demo email checks are not authentication.

**Validation Rules:**

- Extract the email domain.
- Compare it with the configured allowed domain.
- Allow access only when the domain matches exactly.
- Reject all other domains.

**Expected Results:**

| Email                                      | Result         |
| ------------------------------------------ | -------------- |
| [user@hbplus.fit](mailto\:user@hbplus.fit) | Access Allowed |
| [user@gmail.com](mailto\:user@gmail.com)   | Access Denied  |
| [user@yahoo.com](mailto\:user@yahoo.com)   | Access Denied  |

**Error Message:**

"Access restricted. Please login using your official domain email."

If the domain does not match:

- Do not allow dashboard access.
- Sign out the unauthorized user.
- Display the error message on the login page.

### 4.4 Dashboard Page

The dashboard should be accessible only to authenticated users with the allowed email domain.

Display:

- Welcome message.
- Logged-in user's name.
- Logged-in user's email.
- User's Google profile picture, if available.
- Logout button.
- Display the user's Admin or User role.
- Show an administrator-only notice to Admin accounts.

Admin role assignments are stored in Supabase and cannot be changed by the client. Local demo accounts are not Supabase users and cannot access backend data.

### 4.5 Logout Functionality

- Provide a Logout button on the dashboard.
- Clear the Supabase authentication session.
- Redirect the user to the Login Page.
- Prevent access to the dashboard after logout.

### 4.6 Loading and Error Handling

**Loading States:**

- While Google Authentication is in progress.
- While checking the user's email domain.
- While restoring the existing authentication session.

**Error Handling:**

- Google Authentication failure.
- Invalid development demo email.
- Unauthorized email domain.
- Authentication session failure.
- Logout failure.

Display simple and understandable error messages.

## 5. Application Pages

The application will contain only two main pages.

### Page 1: Login Page

Components:

- Application title.
- Welcome message.
- Google Sign-In button.
- In development only, an email field for Admin and User demo role previews.
- Loading indicator.
- Error message.

### Page 2: Dashboard Page

Components:

- Welcome message.
- User name.
- User email.
- Profile picture (if available).
- Admin or User role badge.
- Logout button.

## 6. Authentication Flow

The complete authentication process:

1. User opens the application.
2. Application checks the existing authentication session.
3. If no valid session exists, show the Login Page.
4. User signs in with Google.
5. Supabase receives the authenticated user information.
6. Application validates the user's email domain and reads their role.
7. If the domain matches `hbplus.fit`, allow dashboard access as Admin or User.
8. If the domain does not match, sign out the user and display an error.
9. Authenticated users can log out whenever they want.

## 7. Security Requirements

- Dashboard must not be accessible without authentication.
- Protect dashboard navigation using an authentication check.
- Validate the email domain after either authentication method.
- Unauthorized users must be signed out.
- Store and manage authentication sessions through Supabase.
- Never expose Google client secrets or Supabase service-role keys in frontend code.
- Enforce the allowed-domain restriction for protected database access using Supabase Row Level Security (RLS).
- Store user roles in a table whose users can only read their own role; grant Admin from the Supabase SQL editor or trusted server.
- Keep email-only demo role previews development-only and separate from real Supabase sessions.

**Important:** Domain validation must not rely only on frontend code. Protected backend/database access must also enforce the allowed domain.

## 8. Cross-Platform Requirements

The same React Native codebase must support:

- Android Emulator
- iOS Simulator
- Web Browser

The application should have:

- Responsive layout.
- Consistent UI across platforms.
- Proper alignment and spacing.
- Platform-compatible Google Authentication.
- Proper authentication redirect configuration.

## 9. Suggested Folder Structure

```text
src/
│
├── components/
│   └── GoogleLoginButton.tsx
│
├── screens/
│   ├── LoginScreen.tsx
│   └── DashboardScreen.tsx
│
├── navigation/
│   └── AppNavigator.tsx
│
├── services/
│   └── authService.tsx
│
├── config/
│   └── supabase.tsx
│
└── utils/
    └── domainValidation.tsx

App.tsx
```

### Folder Responsibilities

| Folder/File | Responsibility                            |
| ----------- | ----------------------------------------- |
| components  | Reusable Google Login button              |
| screens     | Login and Dashboard UI                    |
| navigation  | Protected screen navigation               |
| services    | Google login, logout and session handling |
| config      | Supabase configuration                    |
| utils       | Email domain validation                   |
| App.js      | Application entry point                   |

## 10. UI Design Requirements

Keep the interface simple, professional, and minimal.

**Login Page:**

- Centered login container.
- Application title.
- Short welcome text.
- Google Sign-In button.
- Error and loading messages.

**Dashboard Page:**

- Simple dashboard layout.
- Welcome message.
- User profile information.
- Logout button.

**Design Guidelines:**

- Clean background.
- Consistent typography.
- Proper spacing.
- Responsive layout.
- No unnecessary animations or additional UI sections.

## 11. Project Scope

### Included Features

- [x] React Native application.
- [x] React Native Web support.
- [x] Google OAuth authentication.
- [x] Supabase authentication.
- [x] Development-only email role previews.
- [x] Admin/User role support.
- [x] Email domain validation.
- [x] Restricted access for unauthorized domains.
- [x] Login Page.
- [x] Protected Dashboard Page.
- [x] Logout functionality.
- [x] Loading states.
- [x] Error handling.
- [x] Authentication session management.

### Not Included

The following features are outside the scope of this project:

- Admin dashboard.
- Additional user management.
- Profile editing.
- Database-driven business modules.
- Analytics and reports.
- Additional authentication providers.
- Other unnecessary application features.

## 12. Expected Final Output

A simple and secure cross-platform application where:

1. Users can sign in using Google.
2. Only users with `@hbplus.fit` email addresses can access the application.
3. Unauthorized users receive an access restriction message.
4. Authenticated users are assigned the Admin or User role.
5. Users can log out securely.
6. The application runs on Android, iOS, and Web using the same codebase.

**Final Goal:** Build a minimal, beginner-friendly authentication application with organization-domain-based access control and Admin/User roles using React Native, React Native Web, Google OAuth 2.0, and Supabase.
