# Architecture Documentation

## Table of Contents

- [Overview](#overview)
- [Project Structure](#project-structure)
- [Frontend Architecture](#frontend-architecture)
- [Backend Architecture](#backend-architecture)
- [Database & Data Models](#database--data-models)
- [Authentication & Authorization](#authentication--authorization)
- [Caching & Storage](#caching--storage)
- [API Flow](#api-flow)
- [Deployment & Scaling Considerations](#deployment--scaling-considerations)
- [Testing Strategy](#testing-strategy)

---

## Overview

This document provides a high-level overview of the **jnpk backend architecture**, covering module structure, data modeling, authentication, caching, API flow, deployment, and testing strategies. The architecture is designed for **scalability, maintainability, and security**.

### Key Architectural Principles

- **Modular Design**  
  The backend is organized into feature-centric modules (`auth`, `user`, `profile`, etc.) to enable separation of concerns and facilitate long-term maintenance.

- **Layered Architecture**

  - **API Layer**: Exposes RESTful endpoints with request validation, versioning, and centralized routing.
  - **Controller Layer**: Handles HTTP requests, input validation, and response formatting.
  - **Service Layer**: Encapsulates core business logic, domain rules, and transactional workflows.
  - **Data Layer**: Uses **Prisma ORM** with MySQL/PostgreSQL for relational data, soft deletes, and audit-friendly timestamps.

- **Authentication & Authorization**

  - JWT-based authentication with access and refresh tokens
  - Role-Based Access Control (RBAC) for fine-grained permissions
  - Multi-Factor Authentication (MFA) and OTP workflows for enhanced security
  - Session management stored in Redis for reliability

- **Caching & Background Processing**

  - Redis for caching, rate limiting, and session storage
  - Queue-based background jobs for emails, notifications, and other asynchronous tasks
  - Support for scheduled and recurring jobs

- **API Versioning & Documentation**

  - Versioned routes (`v1`, `v2`) for backward compatibility
  - OpenAPI/Swagger documentation for all endpoints

- **Testing Strategy**

  - Unit tests for individual modules and utilities
  - Integration tests for inter-module communication and database interactions
  - E2E/API tests to verify workflows, authentication, and authorization

- **Deployment & DevOps**
  - Dockerized environment with `docker-compose` support
  - Reverse-proxy ready with Nginx and optional HTTPS via Certbot
  - CI/CD pipelines (GitHub Actions, Jenkins) for automated testing and deployment
  - Environment-based configuration for development, staging, and production

This architecture ensures a **robust, scalable, and production-ready backend** capable of handling complex workflows while remaining maintainable and secure.

---

## Project Structure

```tree
jnpk/
├── .next/
├── node_modules/
├── public/
│   ├── images/
│   └── favicon.ico
│
├── src/
│   ├── app/
│   │   ├── auth/
│   │   │   ├── login/
│   │   │   │   └── page.tsx
│   │   │   ├── register/
│   │   │   │   └── page.tsx
│   │   │   ├── forget-password/
│   │   │   │   └── page.tsx
│   │   │   ├── reset-password/
│   │   │   │   └── page.tsx
│   │   │   ├── mfa/
│   │   │   │   └── page.tsx
│   │   │   ├── otp/
│   │   │   │   └── page.tsx
│   │   │   ├── reactivate/
│   │   │   │   └── page.tsx
│   │   │   └── layout.tsx
│   │   │
│   │   ├── admin/
│   │   │   ├── users/
│   │   │   │   ├── page.tsx
│   │   │   │   ├── create/
│   │   │   │   │   └── page.tsx
│   │   │   │   └── [id]/
│   │   │   │       └── page.tsx
│   │   │   ├── profiles/
│   │   │   │   └── page.tsx
│   │   │   └── sessions/
│   │   │       └── page.tsx
│   │   │
│   │   ├── users/
│   │   │   ├── page.tsx
│   │   │   ├── [id]/
│   │   │   │   └── page.tsx
│   │   │   ├── me/
│   │   │   │   ├── page.tsx
│   │   │   │   ├── password/
│   │   │   │   │   └── page.tsx
│   │   │   │   └── username/
│   │   │   │       └── page.tsx
│   │   │   └── layout.tsx
│   │   │
│   │   ├── profile/
│   │   │   ├── page.tsx
│   │   │   ├── edit/
│   │   │   │   └── page.tsx
│   │   │   ├── avatar/
│   │   │   │   └── page.tsx
│   │   │   ├── cover/
│   │   │   │   └── page.tsx
│   │   │   ├── check/
│   │   │   │   └── page.tsx
│   │   │   ├── search/
│   │   │   │   └── page.tsx
│   │   │   ├── social-links/
│   │   │   │   └── page.tsx
│   │   │   └── layout.tsx
│   │   │
│   │   ├── api/v2/
│   │   │   ├── auth/
│   │   │   │   ├── register/
│   │   │   │   │   └── route.ts
│   │   │   │   ├── login/
│   │   │   │   │   └── route.ts
│   │   │   │   ├── sessions/
│   │   │   │   │   ├── me/
│   │   │   │   │   │   └── route.ts
│   │   │   │   │   └── [id]/
│   │   │   │   │       └── route.ts
│   │   │   │   ├── tokens/
│   │   │   │   │   └── refresh/
│   │   │   │   │       └── route.ts
│   │   │   │   ├── password-resets/
│   │   │   │   │   └── route.ts
│   │   │   │   ├── password-checks/
│   │   │   │   │   └── route.ts
│   │   │   │   ├── password/
│   │   │   │   │   └── route.ts
│   │   │   │   ├── emails/
│   │   │   │   │   └── verifications/
│   │   │   │   │       └── route.ts
│   │   │   │   ├── phones/
│   │   │   │   │   └── verifications/
│   │   │   │   │       └── route.ts
│   │   │   │   ├── otps/
│   │   │   │   │   ├── resend/
│   │   │   │   │   │   └── route.ts
│   │   │   │   │   └── verify/
│   │   │   │   │       └── route.ts
│   │   │   │   ├── mfa/
│   │   │   │   │   └── route.ts
│   │   │   │   └── reactivations/
│   │   │   │       └── route.ts
│   │   │   │
│   │   │   ├── users/
│   │   │   │   ├── route.ts
│   │   │   │   ├── [id]/
│   │   │   │   │   ├── route.ts
│   │   │   │   │   └── roles/
│   │   │   │   │       └── route.ts
│   │   │   │   ├── me/
│   │   │   │   │   ├── route.ts
│   │   │   │   │   ├── deactivate/
│   │   │   │   │   │   └── route.ts
│   │   │   │   │   ├── reactivate/
│   │   │   │   │   │   └── route.ts
│   │   │   │   │   └── password/
│   │   │   │   │       └── route.ts
│   │   │   │   └── search/
│   │   │   │       └── route.ts
│   │   │   │
│   │   │   └── profiles/
│   │   │       ├── route.ts
│   │   │       ├── availability/
│   │   │       │   └── route.ts
│   │   │       ├── [id]/
│   │   │       │   ├── route.ts
│   │   │       │   ├── verify/
│   │   │       │   │   └── route.ts
│   │   │       │   ├── notes/
│   │   │       │   │   └── route.ts
│   │   │       │   ├── avatar/
│   │   │       │   │   └── route.ts
│   │   │       │   └── cover/
│   │   │       │       └── route.ts
│   │   │       └── me/
│   │   │           └── profile/
│   │   │               ├── route.ts
│   │   │               ├── avatar/
│   │   │               │   └── route.ts
│   │   │               ├── cover/
│   │   │               │   └── route.ts
│   │   │               └── social-links/
│   │   │                   └── route.ts
│   │   │
│   │   ├── layout.tsx
│   │   └── page.tsx
│   │
│   ├── components/
│   │   ├── layout/
│   │   │   ├── Header.tsx
│   │   │   └── Footer.tsx
│   │   ├── forms/
│   │   │   ├── LoginForm.tsx
│   │   │   ├── RegisterForm.tsx
│   │   │   ├── ProfileForm.tsx
│   │   │   └── UserForm.tsx
│   │   ├── ui/
│   │   │   ├── Button.tsx
│   │   │   ├── Input.tsx
│   │   │   ├── Select.tsx
│   │   │   ├── Modal.tsx
│   │   │   └── Alert.tsx
│   │   └── feedback/
│   │       ├── Spinner.tsx
│   │       └── Alert.tsx
│   │
│   ├── services/
│   │   ├── auth.service.ts
│   │   ├── user.service.ts
│   │   ├── profile.service.ts
│   │   └── index.ts
│   │
│   ├── lib/
│   │   ├── client.ts
│   │   ├── constants.ts
│   │   └── logger.ts
│   │
│   ├── store/
│   │   ├── slices/
│   │   │   ├── authSlice.ts
│   │   │   ├── userSlice.ts
│   │   │   └── profileSlice.ts
│   │   └── store.ts
│   │
│   ├── hooks/
│   │   ├── useAuth.ts
│   │   ├── useUser.ts
│   │   ├── useProfile.ts
│   │   ├── useFetch.ts
│   │   └── useFormHandler.ts
│   │
│   ├── context/
│   │   ├── AuthContext.tsx
│   │   ├── ThemeContext.tsx
│   │   └── AppContext.tsx
│   │
│   ├── utils/
│   │   ├── storage.ts
│   │   ├── formatDate.ts
│   │   ├── validators.ts
│   │   └── errorHandler.ts
│   │
│   └── types/
│       ├── payloads/
│       │   ├── auth.ts
│       │   ├── user.ts
│       │   └── profile.ts
│       ├── responses/
│       │   ├── auth.ts
│       │   ├── user.ts
│       │   └── profile.ts
│       ├── api.ts
│       ├── common.ts
│       └── error.ts
│
├── prisma/
│   └── schema.prisma
│
├── migrations/
│   ├── 20251123-create-users.ts
│   └── 20251124-add-profiles.ts
│
├── tests/
│   ├── unit/
│   ├── integration/
│   └── reports/
│
├── seeds/
│   ├── data/
│   │   ├── users.json
│   │   ├── profiles.json
│   │   └── roles.json
│   └── scripts/
│       ├── seedUsers.ts
│       ├── seedRoles.ts
│       └── seedAll.ts
│
├── docs/
│   ├── openapi.json
│   ├── postman_collection.json
│   └── swagger/
│       └── index.html
│
├── scripts/
│   ├── generate_openapi.sh
│   └── export_postman.sh
│
├── media/
│   ├── avatars/
│   └── covers/
│
├── logs/
│   └── app.log
│
├── .github/
│   ├── dependabot.yml
│   └── workflows/
│       └── ci.yaml
│
├── Dockerfile
├── docker-compose.yml
├── Makefile
├── .env
├── .env.example
├── .dockerignore
├── .gitignore
├── .pre-commit-config.yml
├── Jenkinsfile
├── CONTRIBUTING.md
├── ARCHITECTURE.md
├── TESTING.md
├── LICENSE.md
└── README.md
```

---

## Frontend Architecture

### Frontend Framework & Libraries

- **Next.js (React)** for server-side rendering (SSR) and client-side rendering (CSR)
- **Redux Toolkit** for global state management
- **React Query / SWR** for server state, data fetching, and caching
- **TailwindCSS** for utility-first styling and responsive UI
- **Zod** for runtime validation

### State Management

- **Global state**: Redux Toolkit (for authentication, user profile, theme, etc.)
- **Local component state**: React `useState` / `useReducer`
- **Server state**: React Query / SWR (for API data fetching and caching)

### Routing & Navigation

- **Next.js App Router** for file-based routing
- **Dynamic routes** for resource-based navigation
- **Middleware / Guards** for route protection (authenticated vs public routes)

### Internationalization (i18n)

- **Next.js i18n routing**
- JSON-based translation files (`en.json`, `bn.json`, etc.)
- Dynamic locale switching in the UI

---

## Backend Architecture

### Backend Framework & Libraries

- **Node.js + Next.js API Routes**: Core backend framework for REST APIs.
- **TypeScript**: Enforces type safety and maintainability.
- **Zod**: Validates and transforms incoming request payloads.
- **Prisma ORM**: Handles database interactions (MySQL/PostgreSQL), supports migrations, relations, and type-safe queries.
- **Redis**: Used for caching, session storage, rate-limiting, and background job queues.

### Modules & Services

The backend is organized into the following main modules:

| Module | Description |
|--------|-------------|
| **Auth Module** | Handles registration, login, logout, session management, token refresh, password reset/change, email/phone verification, OTP workflows, MFA, and account reactivation |
| **Users Module** | User CRUD operations, role management, user search, account deactivation/reactivation |
| **Profiles Module** | Profile management, avatar/cover uploads, social links, profile verification, admin notes |

### API v2 Endpoints

The project provides 52 RESTful API endpoints organized under `/api/v2/`:

#### Auth Endpoints (26)

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| POST | `/api/v2/auth/register` | Register new user | Public |
| POST | `/api/v2/auth/login` | Login, issue tokens | Public |
| GET | `/api/v2/auth/sessions/me` | Get current session info | User |
| DELETE | `/api/v2/auth/sessions/me` | Logout current session | User |
| DELETE | `/api/v2/auth/sessions` | Logout all sessions | User |
| DELETE | `/api/v2/auth/sessions/{id}` | Revoke specific session | User/Admin |
| POST | `/api/v2/auth/tokens/refresh` | Refresh access token | Public/User |
| POST | `/api/v2/auth/password-resets` | Request password reset | Public |
| PATCH | `/api/v2/auth/password-resets` | Reset password using OTP | Public |
| POST | `/api/v2/auth/password-checks` | Verify current password | User |
| PATCH | `/api/v2/auth/password` | Change password | User |
| POST | `/api/v2/auth/emails/verifications` | Send email verification | User |
| PATCH | `/api/v2/auth/emails/verifications` | Verify email | User |
| PATCH | `/api/v2/auth/emails` | Change email | User |
| POST | `/api/v2/auth/phones/verifications` | Send phone verification | User |
| PATCH | `/api/v2/auth/phones/verifications` | Verify phone | User |
| PATCH | `/api/v2/auth/phones` | Change phone | User |
| POST | `/api/v2/auth/otps` | Send generic OTP | User |
| PATCH | `/api/v2/auth/otps/resend` | Resend OTP | User |
| PATCH | `/api/v2/auth/otps/verify` | Verify OTP | User |
| GET | `/api/v2/auth/mfa` | Get MFA setup | User |
| POST | `/api/v2/auth/mfa` | Enable MFA | User |
| PATCH | `/api/v2/auth/mfa` | Verify MFA code | User |
| DELETE | `/api/v2/auth/mfa` | Disable MFA | User |
| POST | `/api/v2/auth/reactivations` | Request reactivation | Public |
| PATCH | `/api/v2/auth/reactivations` | Verify OTP & reactivate | Public |

#### Users Endpoints (11)

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| GET | `/api/v2/users` | List users | Admin |
| GET | `/api/v2/users/{id}` | Get user by ID | Admin |
| POST | `/api/v2/users` | Create user manually | Admin |
| PUT | `/api/v2/users/{id}` | Full update user | Admin |
| PATCH | `/api/v2/users/{id}` | Partial update/reactivate | Admin |
| PATCH | `/api/v2/users/{id}/roles` | Assign role | Admin |
| DELETE | `/api/v2/users/{id}` | Soft delete/archive | Admin |
| GET | `/api/v2/users/me` | Get my account identity | User |
| PUT | `/api/v2/users/me` | Replace my identity | User |
| PATCH | `/api/v2/users/me` | Partial update identity | User |
| DELETE | `/api/v2/users/me` | Deactivate/close my account | User |

#### Profiles Endpoints (15)

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| GET | `/api/v2/profiles` | List public profiles | Public |
| GET | `/api/v2/profiles/availability` | Check username/email availability | Public |
| GET | `/api/v2/profiles/{id}` | Get profile by ID | Public |
| GET | `/api/v2/me/profile` | Get my profile | User |
| PUT | `/api/v2/me/profile` | Replace my profile | User |
| PATCH | `/api/v2/me/profile` | Partial update my profile | User |
| PUT | `/api/v2/me/profile/avatar` | Upload/replace avatar | User |
| DELETE | `/api/v2/me/profile/avatar` | Delete avatar | User |
| PUT | `/api/v2/me/profile/cover` | Upload/replace cover | User |
| DELETE | `/api/v2/me/profile/cover` | Delete cover | User |
| PATCH | `/api/v2/me/profile/social-links` | Update social links | User |
| PATCH | `/api/v2/profiles/{id}/verify` | Verify profile | Admin |
| DELETE | `/api/v2/profiles/{id}/avatar` | Remove inappropriate avatar | Admin |
| DELETE | `/api/v2/profiles/{id}/cover` | Remove inappropriate cover | Admin |
| PATCH | `/api/v2/profiles/{id}/notes` | Admin notes | Admin |

### Middleware & Guards

- **Authentication Middleware**: Validates JWT tokens and extracts user information
- **Authorization Middleware**: Checks user roles and permissions
- **Rate Limiter**: Prevents abuse and brute-force attacks
- **Error Handler**: Standardizes error responses

### Error Handling

The application uses a centralized error handling mechanism:

- **Zod Validation Errors**: Returns 400 for invalid request payloads
- **Authentication Errors**: Returns 401 for unauthorized access
- **Authorization Errors**: Returns 403 for forbidden actions
- **Not Found Errors**: Returns 404 for non-existent resources
- **Internal Server Errors**: Returns 500 with generic messages (details logged)

---

## Database & Data Models

### Schema Design

The database schema is defined in Prisma schema (`prisma/schema.prisma`) and includes:

- **User**: Core user entity with authentication fields
- **Profile**: User profile information
- **Session**: User login sessions (stored in Redis)
- **OTP**: One-time password records
- **MFA**: Multi-factor authentication settings

### Relationships

- One-to-One: User ↔ Profile
- One-to-Many: User ↔ Sessions
- One-to-Many: User ↔ OTPs

### ORM Integration

Prisma ORM is used for all database operations:
- Type-safe queries
- Automatic migrations
- Soft delete support
- Transaction support

---

## Authentication & Authorization

### JWT / Session Management

- Access tokens (short-lived, 15 minutes)
- Refresh tokens (long-lived, 7 days)
- Session tracking via Redis
- Token revocation support

### Roles & Permissions

- **Admin**: Full access to all resources
- **Moderator**: Limited admin capabilities
- **User**: Standard user access
- **Public**: No authentication required

---

## Caching & Storage

### Redis / In-Memory Caching

- Session storage
- Rate limiting counters
- Token blacklists
- Cache for frequently accessed data

### File & Media Storage

- Local filesystem for avatars and cover images
- Path: `/media/avatars/` and `/media/covers/`

---

## API Flow

```
Client Request
      │
      ▼
┌─────────────────┐
│  API Route     │
│  (route.ts)     │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Validation     │
│  (Zod Schema)   │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Middleware     │
│  (Auth/Rate)    │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Service Layer │
│  (Business     │
│   Logic)        │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Prisma ORM    │
│  (Database)    │
└────────┬────────┘
         │
         ▼
    Response
```

---

## Deployment & Scaling Considerations

### Docker & Kubernetes

- Multi-stage Dockerfile for optimized image size
- Docker Compose for local development
- Kubernetes-ready deployment configuration

### CI/CD

- Jenkins pipeline for automated testing and deployment
- GitHub Actions workflow for CI
- Pre-commit hooks for code quality

### Environment Configuration

- Development: `.env` with local database
- Production: Environment variables for secrets
- Staging: Separate configuration for testing

---

## Testing Strategy

### Unit Tests

- Test individual functions and services
- Use Jest mocking for dependencies
- Focus on business logic

### Integration Tests

- Test API endpoints with test database
- Verify authentication and authorization
- Check request/response handling

### E2E Tests

- Full user workflows
- Browser automation with Cypress/Playwright

---

## References

- [Next.js Documentation](https://nextjs.org/docs)
- [Prisma Documentation](https://www.prisma.io/docs)
- [Redux Toolkit](https://redux-toolkit.js.org/)
- [Zod Documentation](https://zod.dev/)
- [Jest Documentation](https://jestjs.io/)
