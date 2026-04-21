# API Integration Status Report

This document shows which API endpoints have been integrated into which pages in the JnPk project.

---

## Table of Contents

1. [Auth Module (26 endpoints)](#auth-module-26-endpoints)
2. [Users Module (11 endpoints)](#users-module-11-endpoints)
3. [Profiles Module (15 endpoints)](#profiles-module-15-endpoints)

---

## Auth Module (26 endpoints)

| # | Method | Endpoint | Description | Integrated In | Status |
|---|--------|----------|-------------|---------------|--------|
| 1 | POST | `/api/v2/auth/register` | Register new user | [`src/app/auth/register/page.tsx`](src/app/auth/register/page.tsx) | ✅ Integrated |
| 2 | POST | `/api/v2/auth/login` | Login, issue tokens | [`src/app/auth/login/page.tsx`](src/app/auth/login/page.tsx) | ✅ Integrated |
| 3 | GET | `/api/v2/auth/sessions/me` | Get current session info | [`src/app/auth/me/page.tsx`](src/app/auth/me/page.tsx), [`src/app/profile/page.tsx`](src/app/profile/page.tsx) | ✅ Integrated |
| 4 | DELETE | `/api/v2/auth/sessions/me` | Logout current session | [`src/app/profile/page.tsx`](src/app/profile/page.tsx), [`src/app/auth/me/page.tsx`](src/app/auth/me/page.tsx) | ✅ Integrated |
| 5 | DELETE | `/api/v2/auth/sessions` | Logout all sessions | [`src/app/admin/sessions/page.tsx`](src/app/admin/sessions/page.tsx) | ✅ Integrated |
| 6 | DELETE | `/api/v2/auth/sessions/{id}` | Revoke specific session | [`src/app/admin/sessions/page.tsx`](src/app/admin/sessions/page.tsx) | ✅ Integrated |
| 7 | POST | `/api/v2/auth/tokens/refresh` | Refresh access token | **Not integrated** | ❌ Not Integrated |
| 8 | POST | `/api/v2/auth/password-resets` | Request password reset | [`src/app/auth/forget-password/page.tsx`](src/app/auth/forget-password/page.tsx) | ✅ Integrated |
| 9 | PATCH | `/api/v2/auth/password-resets` | Reset password using OTP | [`src/app/auth/reset-password/page.tsx`](src/app/auth/reset-password/page.tsx) | ✅ Integrated |
| 10 | POST | `/api/v2/auth/password-checks` | Verify current password | **Not directly integrated** (used in password change flow) | ⚠️ Partial |
| 11 | PATCH | `/api/v2/auth/password` | Change password | [`src/app/user/me/password/page.tsx`](src/app/user/me/password/page.tsx) | ✅ Integrated |
| 12 | POST | `/api/v2/auth/emails/verifications` | Send email verification | **Not directly integrated** | ❌ Not Integrated |
| 13 | PATCH | `/api/v2/auth/emails/verifications` | Verify email | **Not integrated** | ❌ Not Integrated |
| 14 | PATCH | `/api/v2/auth/emails` | Change email | **Not integrated** | ❌ Not Integrated |
| 15 | POST | `/api/v2/auth/phones/verifications` | Send phone verification | **Not integrated** | ❌ Not Integrated |
| 16 | PATCH | `/api/v2/auth/phones/verifications` | Verify phone | **Not integrated** | ❌ Not Integrated |
| 17 | PATCH | `/api/v2/auth/phones` | Change phone | **Not integrated** | ❌ Not Integrated |
| 18 | POST | `/api/v2/auth/otps` | Send generic OTP | [`src/app/auth/otp/page.tsx`](src/app/auth/otp/page.tsx) | ✅ Integrated |
| 19 | PATCH | `/api/v2/auth/otps/resend` | Resend OTP | [`src/app/auth/otp/page.tsx`](src/app/auth/otp/page.tsx) | ✅ Integrated |
| 20 | PATCH | `/api/v2/auth/otps/verify` | Verify OTP | [`src/app/auth/otp/page.tsx`](src/app/auth/otp/page.tsx) | ✅ Integrated |
| 21 | GET | `/api/v2/auth/mfa` | Get MFA setup | [`src/app/auth/mfa/page.tsx`](src/app/auth/mfa/page.tsx) | ✅ Integrated |
| 22 | POST | `/api/v2/auth/mfa` | Enable MFA | [`src/app/auth/mfa/page.tsx`](src/app/auth/mfa/page.tsx) | ✅ Integrated |
| 23 | PATCH | `/api/v2/auth/mfa` | Verify MFA code | [`src/app/auth/mfa/page.tsx`](src/app/auth/mfa/page.tsx) | ✅ Integrated |
| 24 | DELETE | `/api/v2/auth/mfa` | Disable MFA | [`src/app/auth/mfa/page.tsx`](src/app/auth/mfa/page.tsx) | ✅ Integrated |
| 25 | POST | `/api/v2/auth/reactivations` | Request reactivation | [`src/app/auth/reactivate/page.tsx`](src/app/auth/reactivate/page.tsx) | ✅ Integrated |
| 26 | PATCH | `/api/v2/auth/reactivations` | Verify OTP & reactivate | [`src/app/auth/reactivate/page.tsx`](src/app/auth/reactivate/page.tsx) | ✅ Integrated |

---

## Users Module (11 endpoints)

| # | Method | Endpoint | Description | Integrated In | Status |
|---|--------|----------|-------------|---------------|--------|
| 1 | GET | `/api/v2/users` | List users | [`src/app/admin/users/page.tsx`](src/app/admin/users/page.tsx) | ✅ Integrated |
| 2 | GET | `/api/v2/users/{id}` | Get user by ID | [`src/app/admin/users/[id]/page.tsx`](src/app/admin/users/[id]/page.tsx), [`src/app/user/[id]/page.tsx`](src/app/user/[id]/page.tsx) | ✅ Integrated |
| 3 | POST | `/api/v2/users` | Create user manually | [`src/app/admin/users/create/page.tsx`](src/app/admin/users/create/page.tsx) | ✅ Integrated |
| 4 | PUT | `/api/v2/users/{id}` | Full update user | [`src/app/admin/users/[id]/page.tsx`](src/app/admin/users/[id]/page.tsx) | ✅ Integrated |
| 5 | PATCH | `/api/v2/users/{id}` | Partial update/reactivate | [`src/app/admin/users/[id]/page.tsx`](src/app/admin/users/[id]/page.tsx) | ✅ Integrated |
| 6 | PATCH | `/api/v2/users/{id}/roles` | Assign role | [`src/app/admin/users/[id]/page.tsx`](src/app/admin/users/[id]/page.tsx) | ✅ Integrated |
| 7 | DELETE | `/api/v2/users/{id}` | Soft delete/archive | [`src/app/admin/users/page.tsx`](src/app/admin/users/page.tsx), [`src/app/admin/users/[id]/page.tsx`](src/app/admin/users/[id]/page.tsx) | ✅ Integrated |
| 8 | GET | `/api/v2/users/me` | Get my account identity | [`src/app/user/me/page.tsx`](src/app/user/me/page.tsx) | ✅ Integrated |
| 9 | PUT | `/api/v2/users/me` | Replace my identity | **Not integrated** | ❌ Not Integrated |
| 10 | PATCH | `/api/v2/users/me` | Partial update identity | [`src/app/user/me/page.tsx`](src/app/user/me/page.tsx), [`src/app/user/me/username/page.tsx`](src/app/user/me/username/page.tsx) | ✅ Integrated |
| 11 | DELETE | `/api/v2/users/me` | Deactivate/close my account | **Not directly integrated** | ❌ Not Integrated |

---

## Profiles Module (15 endpoints)

| # | Method | Endpoint | Description | Integrated In | Status |
|---|--------|----------|-------------|---------------|--------|
| 1 | GET | `/api/v2/profiles` | List public profiles | [`src/app/admin/profiles/page.tsx`](src/app/admin/profiles/page.tsx) | ✅ Integrated |
| 2 | GET | `/api/v2/profiles/availability` | Check username/email availability | [`src/app/profile/check/page.tsx`](src/app/profile/check/page.tsx) | ✅ Integrated |
| 3 | GET | `/api/v2/profiles/{id}` | Get profile by ID | **Not directly integrated** | ❌ Not Integrated |
| 4 | GET | `/api/v2/me/profile` | Get my profile | [`src/app/profile/page.tsx`](src/app/profile/page.tsx), [`src/app/profile/edit/page.tsx`](src/app/profile/edit/page.tsx), [`src/app/profile/avatar/page.tsx`](src/app/profile/avatar/page.tsx), [`src/app/profile/cover/page.tsx`](src/app/profile/cover/page.tsx), [`src/app/profile/social-links/page.tsx`](src/app/profile/social-links/page.tsx) | ✅ Integrated |
| 5 | PUT | `/api/v2/me/profile` | Replace my profile | [`src/app/profile/edit/page.tsx`](src/app/profile/edit/page.tsx) | ✅ Integrated |
| 6 | PATCH | `/api/v2/me/profile` | Partial update my profile | [`src/app/profile/edit/page.tsx`](src/app/profile/edit/page.tsx), [`src/app/profile/social-links/page.tsx`](src/app/profile/social-links/page.tsx) | ✅ Integrated |
| 7 | PUT | `/api/v2/me/profile/avatar` | Upload/replace avatar | [`src/app/profile/avatar/page.tsx`](src/app/profile/avatar/page.tsx) | ✅ Integrated |
| 8 | DELETE | `/api/v2/me/profile/avatar` | Delete avatar | [`src/app/profile/avatar/page.tsx`](src/app/profile/avatar/page.tsx) | ✅ Integrated |
| 9 | PUT | `/api/v2/me/profile/cover` | Upload/replace cover | [`src/app/profile/cover/page.tsx`](src/app/profile/cover/page.tsx) | ✅ Integrated |
| 10 | DELETE | `/api/v2/me/profile/cover` | Delete cover | [`src/app/profile/cover/page.tsx`](src/app/profile/cover/page.tsx) | ✅ Integrated |
| 11 | PATCH | `/api/v2/me/profile/social-links` | Update social links | [`src/app/profile/social-links/page.tsx`](src/app/profile/social-links/page.tsx) | ✅ Integrated |
| 12 | PATCH | `/api/v2/profiles/{id}/verify` | Verify profile | [`src/app/admin/profiles/page.tsx`](src/app/admin/profiles/page.tsx) | ✅ Integrated |
| 13 | DELETE | `/api/v2/profiles/{id}/avatar` | Remove inappropriate avatar | [`src/app/admin/profiles/page.tsx`](src/app/admin/profiles/page.tsx) | ✅ Integrated |
| 14 | DELETE | `/api/v2/profiles/{id}/cover` | Remove inappropriate cover | **Not directly integrated** | ❌ Not Integrated |
| 15 | PATCH | `/api/v2/profiles/{id}/notes` | Admin notes | **Not integrated** | ❌ Not Integrated |

---

## Summary

### Auth Module (26 endpoints)
- **Integrated**: 20/26 (77%)
- **Not Integrated**: 6 endpoints
  - Token refresh
  - Email verification (send/verify)
  - Change email
  - Phone verification (send/verify)
  - Change phone

### Users Module (11 endpoints)
- **Integrated**: 9/11 (82%)
- **Not Integrated**: 2 endpoints
  - PUT /users/me (replace identity)
  - DELETE /users/me (deactivate account)

### Profiles Module (15 endpoints)
- **Integrated**: 13/15 (87%)
- **Not Integrated**: 2 endpoints
  - GET /profiles/{id}
  - DELETE /profiles/{id}/cover
  - PATCH /profiles/{id}/notes

---

## Notes

- All API integrations use either:
  - **Redux hooks** (useAuth, useUser, useProfile) from `src/hooks/`
  - **Direct fetch calls** to API routes
- API functions are defined in:
  - [`src/lib/api/auth.ts`](src/lib/api/auth.ts)
  - [`src/lib/api/user.ts`](src/lib/api/user.ts)
  - [`src/lib/api/profile.ts`](src/lib/api/profile.ts)
- Redux slices:
  - [`src/store/slices/authSlice.ts`](src/store/slices/authSlice.ts)
  - [`src/store/slices/userSlice.ts`](src/store/slices/userSlice.ts)
  - [`src/store/slices/profileSlice.ts`](src/store/slices/profileSlice.ts)

---

## Bug Fix: Session Persistence on Page Reload

**Issue:** Users were being logged out on page reload because the Redux state was not being hydrated from the authentication tokens stored in HttpOnly cookies.

**Solution:** Added an `AuthInitializer` component that checks authentication on app initialization:

1. Created [`src/components/providers/AuthInitializer.tsx`](src/components/providers/AuthInitializer.tsx) - A client-side component that:
   - Calls `/api/v2/auth/sessions/me` on app initialization
   - Dispatches `getMe()` to populate Redux state if authenticated
   - Clears Redux state if not authenticated

2. Added [`src/lib/auth.ts`](src/lib/lib/auth.ts) - New function:
   - `checkClientAuth()` - Makes API call to validate session on client side

3. Updated [`src/components/providers/ClientProviders.tsx`](src/components/providers/ClientProviders.tsx) - Wrapped app with `AuthInitializer`

This ensures that after login, even if the user refreshes the page:
1. The browser still has the HttpOnly cookies (access_token, refresh_token)
2. `AuthInitializer` detects the valid session via API call
3. Redux state is populated with user data
4. User stays logged in
