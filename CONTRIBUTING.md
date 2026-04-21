# Contributing to the Project

## Table of Contents

- [Introduction](#introduction)
- [Code of Conduct](#code-of-conduct)
- [Development Setup](#development-setup)
- [Branching Strategy](#branching-strategy)
- [Coding Standards](#coding-standards)
- [Testing Guidelines](#testing-guidelines)
- [Commit Message Convention](#commit-message-convention)
- [Pull Request Process](#pull-request-process)
- [Reporting Issues](#reporting-issues)
- [Community & Support](#community--support)

---

## Introduction

Thank you for considering contributing to this project!  
This document outlines guidelines and best practices to help you contribute efficiently and maintain a high-quality codebase.

---

## Code of Conduct

All contributors are expected to follow the Code of Conduct:

- Be respectful and inclusive
- Communicate constructively
- Avoid offensive language
- Report any violations promptly

---

## Development Setup

Follow these steps to set up the project locally:

```bash
# 1. Clone the repository
git clone https://github.com/ab-hakim-ayman/jnpk.git
cd jnpk

# 2. Install dependencies
npm install

# 3. Configure environment variables
cp .env.example .env
# Edit the .env file with your local configuration

# 4. Database setup
npx prisma migrate dev --name init

# 5. Run the project
npm run dev
```

## Branching Strategy

We follow the **Git Flow** approach:

- **main** – Production-ready code
- **develop** – Latest development changes
- **feature/*** – New features
- **bugfix/*** – Bug fixes
- **hotfix/*** – Urgent production fixes

> Always branch from `develop` unless fixing critical production issues.

## Coding Standards

Please adhere to the following coding standards:

- Use **ESLint** and **Prettier** for code formatting
- Follow consistent naming conventions:
  - `camelCase` for variables and functions
  - `PascalCase` for components and classes
- Write meaningful comments for complex logic
- Keep functions small and reusable
- Follow Next.js and Node.js best practices
- Ensure API contracts align with v1/v2 routes and Swagger docs
- Use **Zod** for request validation

## Testing Guidelines

Please follow these testing guidelines:

- Write unit tests for new features and bug fixes
- Write integration tests for cross-module functionality
- Run tests before submitting PRs:

  ```bash
  npm run test
  ```

## Commit Message Convention

We use **Conventional Commits** for commit messages:

### Types

- **feat** – New feature
- **fix** – Bug fix
- **chore** – Maintenance
- **docs** – Documentation
- **refactor** – Code refactoring
- **test** – Adding or updating tests

### Examples

```text
feat(auth): add JWT-based login
fix(user): correct profile endpoint response
chore(ci): update GitHub Actions workflow
docs(api): update v2 endpoint documentation
```

## Pull Request Process

Please follow this pull request workflow:

1. Ensure your branch is up-to-date with `develop`
2. Push your changes and open a PR targeting `develop`
3. Include a clear description of changes and reference related issues
4. Address reviewer feedback and obtain approvals
5. Merge only after all approvals are granted and CI/CD checks have passed

## Reporting Issues

Please use **GitHub Issues** to report bugs or suggest features:

- Provide a clear and detailed description of the issue
- Include steps to reproduce the problem
- Attach screenshots or logs where applicable
- Label issues appropriately (bug, enhancement, question)

## Community & Support

We encourage a collaborative and respectful community:

- Join discussions via **GitHub Discussions** or Slack/Discord (if available)
- Be patient, respectful, and constructive when interacting with other contributors
- Share knowledge and help onboard new contributors
