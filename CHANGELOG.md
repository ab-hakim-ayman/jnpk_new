<!-- markdownlint-disable MD024 -->

# Changelog

All notable changes to this project will be documented in this file.
This project adheres to [Semantic Versioning](https://semver.org/).

## [Unreleased]

### Added

- New APIs or endpoints
- New modules
- Additional features

### Changed

- Updated existing endpoints
- Changes in request/response structure

### Fixed

- Bug fixes in API responses
- Authorization issues

### Deprecated

- Deprecated endpoints or features

### Removed

- Removed endpoints or modules

---

## [2.0.0] - 2026-02-22

### Added

#### API v2 Endpoints (52 Total)

The project now includes a complete v2 API with 52 endpoints:

##### Auth Module (26 endpoints)

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/v2/auth/register` | Register new user |
| POST | `/api/v2/auth/login` | Login, issue tokens |
| GET | `/api/v2/auth/sessions/me` | Get current session info |
| DELETE | `/api/v2/auth/sessions/me` | Logout current session |
| DELETE | `/api/v2/auth/sessions` | Logout all sessions |
| DELETE | `/api/v2/auth/sessions/{id}` | Revoke specific session |
| POST | `/api/v2/auth/tokens/refresh` | Refresh access token |
| POST | `/api/v2/auth/password-resets` | Request password reset |
| PATCH | `/api/v2/auth/password-resets` | Reset password using OTP |
| POST | `/api/v2/auth/password-checks` | Verify current password |
| PATCH | `/api/v2/auth/password` | Change password |
| POST | `/api/v2/auth/emails/verifications` | Send email verification |
| PATCH | `/api/v2/auth/emails/verifications` | Verify email |
| PATCH | `/api/v2/auth/emails` | Change email |
| POST | `/api/v2/auth/phones/verifications` | Send phone verification |
| PATCH | `/api/v2/auth/phones/verifications` | Verify phone |
| PATCH | `/api/v2/auth/phones` | Change phone |
| POST | `/api/v2/auth/otps` | Send generic OTP |
| PATCH | `/api/v2/auth/otps/resend` | Resend OTP |
| PATCH | `/api/v2/auth/otps/verify` | Verify OTP |
| GET | `/api/v2/auth/mfa` | Get MFA setup |
| POST | `/api/v2/auth/mfa` | Enable MFA |
| PATCH | `/api/v2/auth/mfa` | Verify MFA code |
| DELETE | `/api/v2/auth/mfa` | Disable MFA |
| POST | `/api/v2/auth/reactivations` | Request reactivation |
| PATCH | `/api/v2/auth/reactivations` | Verify OTP & reactivate |

##### Users Module (11 endpoints)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/v2/users` | List users |
| GET | `/api/v2/users/{id}` | Get user by ID |
| POST | `/api/v2/users` | Create user manually |
| PUT | `/api/v2/users/{id}` | Full update user |
| PATCH | `/api/v2/users/{id}` | Partial update/reactivate |
| PATCH | `/api/v2/users/{id}/roles` | Assign role |
| DELETE | `/api/v2/users/{id}` | Soft delete/archive |
| GET | `/api/v2/users/me` | Get my account identity |
| PUT | `/api/v2/users/me` | Replace my identity |
| PATCH | `/api/v2/users/me` | Partial update identity |
| DELETE | `/api/v2/users/me` | Deactivate/close my account |

##### Profiles Module (15 endpoints)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/v2/profiles` | List public profiles |
| GET | `/api/v2/profiles/availability` | Check username/email availability |
| GET | `/api/v2/profiles/{id}` | Get profile by ID |
| GET | `/api/v2/me/profile` | Get my profile |
| PUT | `/api/v2/me/profile` | Replace my profile |
| PATCH | `/api/v2/me/profile` | Partial update my profile |
| PUT | `/api/v2/me/profile/avatar` | Upload/replace avatar |
| DELETE | `/api/v2/me/profile/avatar` | Delete avatar |
| PUT | `/api/v2/me/profile/cover` | Upload/replace cover |
| DELETE | `/api/v2/me/profile/cover` | Delete cover |
| PATCH | `/api/v2/me/profile/social-links` | Update social links |
| PATCH | `/api/v2/profiles/{id}/verify` | Verify profile |
| DELETE | `/api/v2/profiles/{id}/avatar` | Remove inappropriate avatar |
| DELETE | `/api/v2/profiles/{id}/cover` | Remove inappropriate cover |
| PATCH | `/api/v2/profiles/{id}/notes` | Admin notes |

#### Admin Dashboard

- User management pages (`/admin/users`, `/admin/users/[id]`, `/admin/users/create`)
- Profile management pages (`/admin/profiles`)
- Session management page (`/admin/sessions`)

#### New Pages

- MFA setup page (`/auth/mfa`)
- OTP verification page (`/auth/otp`)
- Account reactivation page (`/auth/reactivate`)

### Changed

- Updated all frontend API integrations to use v2 endpoints
- Changed request/response payloads to use snake_case field names
- Updated type definitions in `/src/types/payloads/` to include v2 schemas

### Fixed

- TypeScript errors in user.service.ts (removed references to non-existent fields)
- Service layer compatibility with Prisma schema

---

## [1.0.0] - 2025-12-24

### Added

#### User Module

- `GET /api/users` - List all users (Admin)
- `GET /api/users/{id}` - Get user (Admin)
- `POST /api/users` - Create user (Admin)
- `PUT /api/users/{id}` - Update user (Admin)
- `PATCH /api/users/{id}` - Partial update (Admin)
- `DELETE /api/users/{id}` - Soft delete user (Admin)
- `GET /api/users/me` - Get own info (User)
- `PUT /api/users/me` - Update own info (User)
- `PATCH /api/users/me/username` - Change username (User)
- `PATCH /api/users/me/password` - Change password (User)
- `DELETE /api/users/me/deactivate` - Deactivate own account (User)
- `PATCH /api/users/me/reactivate` - Reactivate account (User)
- `GET /api/users/search` - Search users (Admin)
- `PATCH /api/users/{id}/roles` - Update user role (Admin)

#### Auth Module

- `POST /api/auth/register` - Register account (Public)
- `POST /api/auth/login` - Login (Public)
- `POST /api/auth/logout` - Logout (User)
- `POST /api/auth/logout-all` - Logout all sessions (User)
- `POST /api/auth/refresh-token` - Refresh token (User)
- `POST /api/auth/revoke-token` - Revoke access/refresh token (User/Admin)
- `POST /api/auth/forget-password` - Forgot password (Public)
- `POST /api/auth/reset-password` - Reset via OTP (Public)
- `POST /api/auth/verify-password` - Verify password (User)
- `PATCH /api/auth/change-password` - Change password (User)
- `GET /api/auth/me` - Get logged-in user info (User)
- `POST /api/auth/verify-email/request` - Request email verification (User)
- `POST /api/auth/verify-email/confirm` - Confirm email verification (User)
- `POST /api/auth/change-email` - Change email (User)
- `POST /api/auth/verify-phone/request` - Request phone verification (User)
- `POST /api/auth/verify-phone/confirm` - Confirm phone verification (User)
- `POST /api/auth/change-phone` - Change phone (User)
- `POST /api/auth/otp-request` - Request OTP (User)
- `POST /api/auth/otp-resend` - Resend OTP (User)
- `POST /api/auth/otp-verify` - Verify OTP (User)
- `GET /api/auth/mfa-setup` - Setup MFA (User)
- `POST /api/auth/mfa-enable` - Enable MFA (User)
- `POST /api/auth/mfa-verify` - Verify MFA (User)
- `POST /api/auth/mfa-disable` - Disable MFA (User)

#### Profile Module

- `GET /api/profile` - Get profile (User/Admin)
- `PUT /api/profile` - Update profile (User/Admin)
- `PATCH /api/profile` - Partial update (User/Admin)
- `PUT /api/profile/avatar` - Update avatar (User)
- `DELETE /api/profile/avatar` - Delete avatar (User)
- `PUT /api/profile/cover` - Update cover photo (User)
- `DELETE /api/profile/cover` - Delete cover photo (User)
- `GET /api/profile/check` - Check availability (username, email, phone) (User/Admin)
- `GET /api/profile/search` - Search profiles (Admin)
- `GET /api/profile/social-links` - List linked socials (User)
