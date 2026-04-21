# JavaScript NextJS Prisma Kit (JNPK)

A production-ready Next.js full-stack starter kit built for developing scalable, secure, and maintainable web applications. It adopts a feature-centric, modular architecture with built-in support for authentication, authorization, user and profile management, session tracking, OTP workflows, Multi-Factor Authentication (MFA), API versioning, and internationalization.

## Table of Contents

- [Badges](#badges)
- [Features](#features)
- [Prerequisites](#prerequisites)
- [Quick Start](#quick-start)
- [Docker Setup](#docker-setup)
- [API Documentation](#api-documentation)
- [Testing](#testing)
- [Deployment](#deployment)
- [Changelog](#changelog)
- [Contributing](#contributing)
- [License](#license)

## Badges

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Node.js](https://img.shields.io/badge/Node.js-%3E%3D18.x-green)](https://nodejs.org/)
[![Next.js](https://img.shields.io/badge/Next.js-App%20Router-black)](https://nextjs.com/)
[![TypeScript](https://img.shields.io/badge/TypeScript-Strict-blue)](https://www.typescriptlang.org/)
[![Build Status](https://img.shields.io/github/actions/workflow/status/ab-hakim-ayman/jnpk/ci.yaml)](https://github.com/ab-hakim-ayman/jnpk/actions)
[![Tests](https://img.shields.io/badge/tests-jest-brightgreen)](https://jestjs.io/)
[![ORM](https://img.shields.io/badge/ORM-Prisma-2D3748)](https://www.prisma.io/)
[![Database](https://img.shields.io/badge/Database-PostgreSQL-4479A1)](https://www.postgresql.org/)
[![Redis](https://img.shields.io/badge/Cache-Redis-red)](https://redis.io/)
[![Docker](https://img.shields.io/badge/Docker-ready-blue)](https://www.docker.com/)
[![GitHub stars](https://img.shields.io/github/stars/ab-hakim-ayman/jnpk?style=social)](https://github.com/ab-hakim-ayman/jnpk)

## Features

- **Secure Authentication & Access Control**  
  JWT-based authentication with refresh tokens, secure session handling, role-based access control (RBAC), and account state management.

- **Advanced Security Layers**  
  Built-in support for OTP workflows, Multi-Factor Authentication (MFA), token revocation, rate limiting, and brute-force protection mechanisms.

- **User & Profile Management**  
  Comprehensive user lifecycle management with admin and self-service APIs, profile editing, avatar and cover management, and visibility controls.

- **Modular & Scalable Architecture**  
  Feature-centric, cleanly separated modules (auth, users, profile) following clear separation of concerns across API routes, services, and middlewares.

- **API-First Design**  
  Standardized RESTful APIs with strict request/response contracts. The project includes **52 v2 API endpoints**.

- **Internationalization (i18n)**  
  Built-in multi-language support for UI and system messages.

- **Prisma ORM & Data Layer**  
  Prisma ORM integration with PostgreSQL/MySQL, soft deletes, audit-friendly timestamps, and well-defined relational models.

- **Comprehensive Testing Strategy**  
  Unit and integration testing coverage across frontend components, backend services, and API routes.

- **Production & DevOps Ready**  
  Dockerized setup, CI/CD pipeline support (Jenkins, GitHub Actions), environment-based configuration, logging, and Nginx reverse-proxy-ready deployment.

## Prerequisites

Before setting up or running the project, ensure your development environment includes:

- **Node.js** ≥ 18.x  
- **npm** ≥ 9.x or **Yarn** ≥ 1.22  
- **Git**  
- **Docker & Docker Compose**  
- **PostgreSQL** or **MySQL**  
- **Redis**  

## Quick Start

```bash
# 1. Clone the repository
git clone https://github.com/ab-hakim-ayman/jnpk.git
cd jnpk

# 2. Install dependencies
npm install

# 3. Configure environment variables
cp .env.example .env

# 4. Database setup
npx prisma migrate dev --name init

# 5. Run the project
npm run dev
```

## Docker Setup

```bash
# Build and start all services
docker-compose up --build

# Start services in detached mode
docker-compose up -d

# Stop services
docker-compose down
```

## API Documentation

This project provides a comprehensive set of **RESTful APIs** with standardized JSON-based request and response structures.

### API v2 Endpoints (52 Total)

The project includes 52 v2 API endpoints organized under `/api/v2/`:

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

### Swagger Documentation

Access the API documentation at:
- `/docs/swagger/index.html`
- `/api-docs` (when running locally)

## Testing

```bash
# Run all tests
npm test

# Run unit tests
npm run test:unit

# Run integration tests
npm run test:integration

# Generate coverage report
npm run test:coverage
```

## Deployment

This project supports flexible deployment across multiple environments:

- **Docker**: Use `Dockerfile` and `docker-compose.yml`
- **Cloud Platforms**: AWS, Render, Heroku, Vercel
- **CI/CD**: Jenkins, GitHub Actions

For detailed deployment instructions, see [ARCHITECTURE.md](ARCHITECTURE.md).

## Changelog

For a complete version history and detailed updates, see [CHANGELOG.md](CHANGELOG.md).

## Contributing

We welcome all types of contributions! Please see [CONTRIBUTING.md](CONTRIBUTING.md) for detailed guidelines.

## License

This project is licensed under the **MIT License**. See [LICENSE.md](LICENSE.md) for details.
