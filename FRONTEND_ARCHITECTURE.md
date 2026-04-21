# Frontend Architecture - JNPk SaaS Project

## Executive Summary

This document outlines the complete frontend architecture for the JNPk project after restructuring. The goal is to provide a minimal, domain-driven, scalable SaaS frontend with 9 pages maximum.

---

## Final Route Structure (9 Pages Total)

| Route | Purpose | Auth Required | Admin Only |
|-------|---------|---------------|-------------|
| `/login` | User login with MFA support | No | No |
| `/register` | New user registration | No | No |
| `/forgot-password` | Password reset flow | No | No |
| `/reactivate` | Account reactivation | No | No |
| `/settings/account` | Account management | Yes | No |
| `/settings/profile` | Profile management | Yes | No |
| `/settings/security` | Security settings (password, MFA, sessions) | Yes | No |
| `/admin/users` | User management list | Yes | Yes |
| `/admin/users/[id]` | User details & edit | Yes | Yes |
| `/[username]` | Public profile | No | No |

**Total: 10 routes (9 pages + dynamic profile)**

---

## API to Page Mapping

### 🔐 AUTH (26 APIs)

| API Endpoint | Method | Page | Component Type | Notes |
|-------------|--------|------|----------------|-------|
| `/auth/register` | POST | `/register` | Registration Form | Full page, shows OTP modal on success |
| `/auth/emails/verifications` | POST | `/register` | OTP Modal | Email verification after register |
| `/auth/emails/verifications` | PATCH | `/register` | OTP Modal | Verify email with OTP |
| `/auth/reactivations` | POST | `/reactivate` | Reactivation Form | Request account reactivation |
| `/auth/reactivations` | PATCH | `/reactivate` | OTP Modal | Verify reactivation |
| `/auth/login` | POST | `/login` | Login Form | Full page |
| `/auth/mfa` | GET | `/login` | MFA Modal | Check if MFA required |
| `/auth/mfa` | POST | `/login` | MFA Setup Modal | Setup MFA after login |
| `/auth/mfa` | PATCH | `/login` | MFA Verify Modal | Verify MFA code |
| `/auth/mfa` | DELETE | `/settings/security` | Confirm Modal | Disable MFA |
| `/auth/password-resets` | POST | `/forgot-password` | Password Reset Form | Step 1: Request reset |
| `/auth/password-resets` | PATCH | `/forgot-password` | New Password Form | Step 2: Set new password |
| `/auth/password-checks` | POST | `/settings/security` | Inline Form | Verify current password |
| `/auth/password` | PATCH | `/settings/security` | Inline Form | Change password |
| `/auth/sessions/me` | GET | `/settings/security` | Session Table | Current session info |
| `/auth/sessions/me` | DELETE | `/settings/security` | Row Action | Logout current session |
| `/auth/sessions` | DELETE | `/settings/security` | Confirm Modal | Logout all sessions |
| `/auth/sessions/{id}` | DELETE | `/settings/security` | Row Action | Revoke specific session |
| `/auth/emails` | PATCH | `/settings/security` | Email Change Form | Change email |
| `/auth/emails/verifications` | POST | `/settings/security` | OTP Modal | Verify new email |
| `/auth/emails/verifications` | PATCH | `/settings/security` | OTP Modal | Confirm email change |
| `/auth/phones` | PATCH | `/settings/security` | Phone Change Form | Change phone |
| `/auth/phones/verifications` | POST | `/settings/security` | OTP Modal | Verify new phone |
| `/auth/phones/verifications` | PATCH | `/settings/security` | OTP Modal | Confirm phone change |
| `/auth/otps` | POST | Generic | OTP Modal Helper | Request OTP (any type) |
| `/auth/otps/resend` | POST | Generic | OTP Modal Helper | Resend OTP |
| `/auth/otps/verify` | POST | Generic | OTP Modal Helper | Verify OTP |

### 👤 USERS (11 APIs)

| API Endpoint | Method | Page | Component Type | Notes |
|-------------|--------|------|----------------|-------|
| `/users/me` | GET | `/settings/account` | Account Info | Load user data |
| `/users/me` | PUT | `/settings/account` | Account Form | Update account |
| `/users/me` | PATCH | `/settings/account` | Account Form | Partial update |
| `/users/me` | DELETE | `/settings/account` | Confirm Modal | Deactivate account |
| `/users` | GET | `/admin/users` | User Table | List all users |
| `/users` | POST | `/admin/users/create` | Create User Form | Create new user |
| `/users/{id}` | GET | `/admin/users/[id]` | User Details | View user |
| `/users/{id}` | PUT | `/admin/users/[id]` | Edit Form | Full update |
| `/users/{id}` | PATCH | `/admin/users/[id]` | Edit Form | Partial update |
| `/users/{id}` | PATCH | `/admin/users/[id]` | Role Dropdown | Assign role |
| `/users/{id}` | DELETE | `/admin/users/[id]` | Confirm Modal | Archive user |

### 🧑‍💻 PROFILES (15 APIs)

| API Endpoint | Method | Page | Component Type | Notes |
|-------------|--------|------|----------------|-------|
| `/me/profile` | GET | `/settings/profile` | Profile Form | Load profile |
| `/me/profile` | PUT | `/settings/profile` | Profile Form | Full update |
| `/me/profile` | PATCH | `/settings/profile` | Profile Form | Partial update |
| `/me/profile/avatar` | PUT | `/settings/profile` | File Uploader | Upload avatar |
| `/me/profile/avatar` | DELETE | `/settings/profile` | Inline Action | Remove avatar |
| `/me/profile/cover` | PUT | `/settings/profile` | File Uploader | Upload cover |
| `/me/profile/cover` | DELETE | `/settings/profile` | Inline Action | Remove cover |
| `/me/profile/social-links` | PATCH | `/settings/profile` | Social Links Form | Update social links |
| `/profiles` | GET | `/[username]` | Public Profile | List profiles |
| `/profiles/{id}` | GET | `/[username]` | Public Profile | View profile |
| `/profiles/{id}/verify` | PATCH | `/[username]` | Admin Action | Verify profile |
| `/profiles/{id}/avatar` | DELETE | `/[username]` | Admin Action | Remove avatar |
| `/profiles/{id}/cover` | DELETE | `/[username]` | Admin Action | Remove cover |
| `/profiles/{id}/notes` | PATCH | `/[username]` | Admin Action | Add admin notes |
| `/profiles/availability` | GET | `/register` | Availability Check | Check username/email |

---

## Business Flow Map

### 1. Registration Flow
```
/register (form) 
  → POST /auth/register
  → Success → Show OTP Modal
  → POST /auth/emails/verifications
  → Verified → Redirect /settings/profile
```

### 2. Login + MFA Flow
```
/login (form)
  → POST /auth/login
  → If MFA required → Show MFA Modal
  → POST /auth/mfa/verify
  → Success → Redirect /settings/profile
```

### 3. Password Reset Flow
```
/forgot-password
  → Step 1: Enter email → POST /auth/password-resets
  → Step 2: Enter OTP + new password → PATCH /auth/password-resets
  → Success → Redirect /login
```

### 4. Account Reactivation Flow
```
/reactivate
  → Enter email → POST /auth/reactivations
  → Enter OTP → PATCH /auth/reactivations
  → Success → Redirect /login
```

### 5. User Self-Management Flow
```
/settings/account → View/Edit account info
/settings/profile → View/Edit profile (avatar, cover, bio)
/settings/security → Password, MFA, Sessions, Email, Phone
```

### 6. Admin User Management Flow
```
/admin/users → Table with search/filter
  → Row action: View → /admin/users/[id]
  → Row action: Assign role → Dropdown
  → Row action: Archive → Confirm Modal

/admin/users/[id] → Tabs: Account | Roles | Status
  → Save → PUT/PATCH /users/{id}
  → Delete → Confirm Modal → DELETE /users/{id}
```

---

## Navigation Flow

### Entry Points
- **Public**: `/login`, `/register`, `/forgot-password`, `/reactivate`, `/[username]`
- **Authenticated**: `/settings/*`, `/admin/*`
- **Admin Only**: `/admin/users`, `/admin/users/[id]`

### Redirect Logic
| From | Condition | To |
|------|-----------|-----|
| `/login` | Already authenticated | `/settings/profile` |
| `/register` | Already authenticated | `/settings/profile` |
| `/settings/*` | Not authenticated | `/login` |
| `/admin/*` | Not admin | `/` or `/login` |
| Any | Session expired | `/login` |

### Role-Based Navigation
- **Regular User**: Can access `/settings/*`, `/[username]`
- **Admin**: Can access all routes including `/admin/*`
- **Public**: Only auth pages and public profiles

---

## Modal Usage Map

| Action | Type | Trigger |
|--------|------|---------|
| Email verification | OTP Modal | After register, email change |
| Phone verification | OTP Modal | Phone change |
| MFA verify | OTP Modal | Login with MFA enabled |
| MFA setup | QR + Input Modal | Enable MFA |
| MFA disable | Confirm Modal | Disable MFA |
| Assign role | Dropdown | Admin user list |
| Archive user | Confirm Modal | Admin user actions |
| Delete account | Confirm Modal | Account settings |
| Logout all sessions | Confirm Modal | Security settings |
| Upload avatar | File Input | Profile settings |
| Revoke session | Row Action | Security settings |

---

## UX Patterns

### 1. OTP Verification Pattern
- Show 6-digit input field
- Auto-focus on input
- Countdown timer for resend (60s)
- Resend button after timeout
- Success: Close modal, show toast, proceed
- Error: Show error message, allow retry

### 2. File Upload Pattern
- Drag & drop zone
- File type validation (images only)
- Preview before upload
- Progress indicator during upload
- Success: Show uploaded file, toast
- Error: Show error message

### 3. Session Management Pattern
- Table with columns: Device, IP, Location, Last Active, Actions
- Row actions: Revoke
- Bulk action: Logout all
- Current session highlighted

### 4. Role Assignment Pattern
- Dropdown with roles: User, Moderator, Admin
- Immediate API call on change
- Optimistic UI update
- Error: Revert, show toast

### 5. Destructive Action Pattern
- Always use confirm modal
- Show warning message
- Require typing confirmation for account deletion
- Loading state during action
- Success: Redirect or refresh

### 6. Error Handling Pattern
- Inline errors for form validation
- Toast notifications for API errors
- Error boundary for component errors
- Retry button for network errors

### 7. Loading State Pattern
- Skeleton loaders for initial data
- Spinner for actions
- Disabled buttons during submission
- Optimistic updates where possible

### 8. Success Feedback Pattern
- Toast notifications (auto-dismiss 5s)
- Inline success messages (dismissable)
- Redirect to next logical page
- Refresh data after mutations

### 9. Empty State Pattern
- Friendly illustration
- Descriptive message
- Call to action button
- Search: "No results found"

---

## Pages to Remove (Redundant)

Based on the architecture, the following old routes should be removed or redirected:

1. `/auth/forget-password` → `/forgot-password`
2. `/auth/reset-password` → `/forgot-password`
3. `/auth/mfa` → `/settings/security` (as modal)
4. `/auth/otp` → Modal (generic)
5. `/auth/me` → `/settings/account`
6. `/profile` → `/settings/profile`
7. `/profile/edit` → `/settings/profile`
8. `/profile/avatar` → `/settings/profile`
9. `/profile/cover` → `/settings/profile`
10. `/profile/social-links` → `/settings/profile`
11. `/profile/search` → `/[username]`
12. `/profile/check` → Inline validation
13. `/user` → `/settings/account`
14. `/admin/profiles` → `/[username]` (admin view)
15. `/admin/sessions` → `/settings/security`

---

## Summary Statistics

- **Original Pages**: ~30+ (scattered)
- **Final Pages**: 9 pages (plus dynamic profile)
- **Auth APIs**: 26 (all integrated)
- **User APIs**: 11 (all integrated)
- **Profile APIs**: 15 (all integrated)
- **Total APIs**: 52 (100% coverage)

---

## Implementation Notes

1. **No endpoint-based page design**: All pages are workflow-driven
2. **Modal-first for secondary actions**: OTP, confirmations, forms
3. **Inline editing**: Profile, social links, session management
4. **Table with actions**: Admin user list
5. **Role-based access**: Middleware protection
6. **Unified error handling**: Toast system
7. **Loading states**: Skeleton + spinners
8. **Responsive**: Mobile-first design
