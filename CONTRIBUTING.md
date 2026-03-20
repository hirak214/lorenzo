# Contributing to Lorenzo Marketplace

Thank you for your interest in contributing! This document explains how to get the project running locally and how to submit changes.

---

## Table of Contents

- [Fork and clone](#fork-and-clone)
- [Local setup](#local-setup)
- [Branching and making changes](#branching-and-making-changes)
- [Code style guidelines](#code-style-guidelines)
- [Running tests](#running-tests)
- [Submitting a pull request](#submitting-a-pull-request)

---

## Fork and clone

1. Click **Fork** on the GitHub repository page to create your own copy.
2. Clone your fork locally:

```bash
git clone https://github.com/your-username/lorenzo.git
cd lorenzo
```

3. Add the upstream remote so you can pull future changes:

```bash
git remote add upstream https://github.com/original-owner/lorenzo.git
```

---

## Local setup

### Prerequisites

- Node.js 18+
- A MongoDB database (local or Atlas)
- A Google OAuth application
- An UploadThing account

### Steps

```bash
# Install dependencies
npm install

# Create and populate .env.local
cp .env.example .env.local
# Edit .env.local with your credentials

# Start the development server
npm run dev
```

The app will be available at [http://localhost:3000](http://localhost:3000).

---

## Branching and making changes

Create a descriptive branch off `main` for every change:

```bash
git checkout -b feat/my-new-feature
# or
git checkout -b fix/the-broken-thing
```

Common prefixes:

| Prefix | Use for |
|--------|---------|
| `feat/` | New features |
| `fix/` | Bug fixes |
| `refactor/` | Code restructuring with no behavior change |
| `docs/` | Documentation only |
| `test/` | Adding or updating tests |
| `chore/` | Build, config, dependency updates |

---

## Code style guidelines

- **Follow existing patterns.** Look at nearby files before adding new utilities or components.
- **Design tokens.** All colors, spacing, and typography should use CSS custom properties defined in `src/app/globals.css`. Avoid hardcoding hex values or pixel sizes that duplicate existing tokens.
- **TypeScript.** All new files should be TypeScript. Avoid `any` — use the types in `src/types/index.ts` or extend them.
- **Component structure.** Place reusable components in `src/components/`. Keep page-specific UI inside the relevant `src/app/` route directory.
- **Server vs. client.** Prefer React Server Components. Only add `"use client"` when interactivity or browser APIs are required.
- **API routes.** All API handlers live under `src/app/api/`. Return consistent JSON shapes and use appropriate HTTP status codes.
- **Database access.** Use the Mongoose models in `src/lib/db/models/` and call `connectDB()` from `src/lib/db/connect.ts` at the start of every API handler.
- **Lint.** Run `npm run lint` before committing. Fix all ESLint warnings.

---

## Running tests

```bash
# Run all tests once
npm test

# Run tests in watch mode during development
npm run test:watch
```

Tests live in the `__tests__/` directory. Use [Vitest](https://vitest.dev) + [Testing Library](https://testing-library.com) for new tests.

---

## Submitting a pull request

1. Push your branch to your fork:

```bash
git push origin feat/my-new-feature
```

2. Open a pull request against `main` on the upstream repository.
3. Fill out the PR template:
   - Describe what changed and why.
   - Link any related issues (e.g., `Closes #42`).
   - Include screenshots for UI changes.
4. Make sure all CI checks pass (build, lint, tests).
5. A maintainer will review and merge your PR.

---

If you have questions, open a [GitHub Discussion](../../discussions) or file an [issue](../../issues).
