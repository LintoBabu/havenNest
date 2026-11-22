# 🏡 HavenNest: Real Estate Marketplace

A full-stack property marketplace where people rent or buy homes directly from their owners.
Owners list a home with photos in minutes, and anyone can search, filter and get in touch.

[![CI](https://github.com/LintoBabu/havenNest/actions/workflows/ci.yml/badge.svg)](https://github.com/LintoBabu/havenNest/actions/workflows/ci.yml)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white)
![React](https://img.shields.io/badge/React-19-20232A?logo=react&logoColor=61DAFB)
![Express](https://img.shields.io/badge/Express-5-000000?logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-7-47A248?logo=mongodb&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?logo=tailwindcss&logoColor=white)
![License](https://img.shields.io/badge/license-MIT-blue)

![Home page](docs/screenshots/home.jpg)

| Search with filters (dark mode) | Listing details |
|---|---|
| ![Search page in dark mode](docs/screenshots/search-dark.jpg) | ![Listing page](docs/screenshots/listing.jpg) |

## ✨ Features

- **Home page:** hero search, special offers, **browse by city** tiles with live counts, latest rentals and sales.
- **Browse and search:** keyword search across title, description and address. You can filter by rent or buy, offers, parking and furnished, sort by date or price, and load more results. Filters live in the URL, so every search can be shared.
- **Listing pages:** gap-free photo grid with a full-screen viewer, key facts, "Posted 2 weeks ago", save (♥), native share on phones, a home-loan **EMI calculator** for homes for sale, in-app **enquiries** to the owner, "More homes in <city>", and a sticky price bar on phones.
- **Owner tools:** create and edit listings with drag-and-drop photo upload (pick any photo as the cover) and live form validation. You can also delete a listing, with a confirmation step.
- **Accounts:** sign up (with a live password-strength meter), sign in, one-click **demo account**, and optional Google sign-in. Illustrated avatars by default, or upload your own photo.
- **Profile dashboard:** cover header, listing stats, and tabs for *My listings*, *Account* and *Security*. Changing your password requires your current one, and deleting your account also removes your listings.
- **Made for India:** prices in rupees with Indian digit grouping (₹1,45,00,000), shown as lakh and crore on cards (₹45 L, ₹1.2 Cr).
- **Polished UI:** responsive down to phone size, light/dark/system theme without a flash on load, accessible Radix dropdowns, account menu and dialogs, ₹ price inputs with live Indian formatting, steppers, skeleton loaders and toasts.
- **Fast:** every photo is served at the size it's shown (WebP/AVIF through responsive `srcset`), off-screen images load lazily, a listing opens instantly from the card you hovered, pages are code-split, and React Compiler memoizes components automatically.
- **Realistic demo data:** `pnpm seed` creates 24 homes across Kerala, Bengaluru and Chennai from 4 owners, with photos and rupee prices.

## 🧱 Tech stack

| | |
|---|---|
| **Client** | React 19 + React Compiler, TypeScript 7, Vite 8 (Rolldown), React Router 8 (lazy routes), TanStack Query 5, Zustand 5, React Hook Form + Zod 4, Tailwind CSS v4, lucide icons, sonner |
| **Server** | Node.js 26 LTS, Express 5, TypeScript 7, Zod 4 request validation, Mongoose 9, JWT via `jose` in httpOnly cookies, Argon2id password hashing, Multer + Cloudinary |
| **Quality** | Strict TypeScript, ESLint 10 (incl. React Compiler rules), Vitest 5 + Supertest (API on in-memory MongoDB), React Testing Library, GitHub Actions CI |
| **Tooling** | pnpm 12 workspaces (one install, one `dev` command), Docker Compose for MongoDB, seed script |

## 🗂️ Project structure

```
.
├── client/                     React app
│   └── src/
│       ├── app/                router (lazy-loaded pages) and providers
│       ├── components/
│       │   ├── layout/         navbar, footer, theme toggle
│       │   └── ui/             button, field, toggle, dialog, skeleton…
│       ├── features/           each feature owns its API hooks, components and pages
│       │   ├── auth/
│       │   ├── listings/
│       │   └── profile/
│       ├── hooks/  lib/  pages/  styles/  types/
├── server/                     Express API
│   ├── src/
│   │   ├── config/             validated environment variables
│   │   ├── features/           auth · users · listings · uploads
│   │   │   └── listings/       listing.model / .schemas / .controller / .routes
│   │   ├── middleware/         requireAuth, validateBody, errorHandler
│   │   └── scripts/seed.ts
│   └── tests/                  65 API tests
├── docker-compose.yml          local MongoDB
└── .github/workflows/ci.yml    type check, lint, test, build
```

## 🔌 API

All responses are JSON. Errors always look like `{ "success": false, "statusCode": 400, "message": "…" }`.

| Method | Endpoint | Auth | Description |
|---|---|:---:|---|
| `POST` | `/api/auth/sign-up` | | Create an account (signs you in) |
| `POST` | `/api/auth/sign-in` | | Sign in with email and password |
| `POST` | `/api/auth/google` | | Sign in with a Google profile |
| `POST` | `/api/auth/sign-out` | | Clear the session cookie |
| `GET` | `/api/auth/me` | ✅ | The signed-in user |
| `GET` | `/api/listings` | | Search: `q`, `type`, `offer`, `parking`, `furnished`, `sort`, `page`, `limit` |
| `GET` | `/api/listings/:id` | | One listing |
| `POST` | `/api/listings` | ✅ | Create a listing |
| `PATCH` | `/api/listings/:id` | ✅ owner | Update a listing |
| `DELETE` | `/api/listings/:id` | ✅ owner | Delete a listing |
| `GET` | `/api/users/:id` | ✅ | Public contact details of a user |
| `PATCH` | `/api/users/:id` | ✅ self | Update your profile |
| `DELETE` | `/api/users/:id` | ✅ self | Delete your account and listings |
| `GET` | `/api/users/:id/listings` | ✅ self | Your listings |
| `GET` | `/api/listings/cities` | | Listing counts per city, with a cover photo |
| `GET` | `/api/me/saved` · `/api/me/saved/ids` | ✅ | Your saved homes |
| `PUT` / `DELETE` | `/api/me/saved/:listingId` | ✅ | Save / unsave a home |
| `POST` | `/api/enquiries/:listingId` | ✅ | Send an enquiry to the owner |
| `GET` | `/api/enquiries/received` · `/sent` | ✅ | Your enquiry inbox and outbox |
| `POST` | `/api/enquiries/:id/read` | ✅ recipient | Mark an enquiry as read |
| `POST` | `/api/uploads` | ✅ | Upload an image (`multipart`, field `image`, ≤ 2 MB) |

## 🚀 Getting started

**Requirements:** Node.js 26+, pnpm (`npm i -g pnpm`) and Docker (or any MongoDB).

```bash
git clone https://github.com/LintoBabu/havenNest.git
cd havenNest
pnpm install

cp server/.env.example server/.env   # defaults work as-is for local development
pnpm db:up                           # start MongoDB in Docker
pnpm seed                            # optional: demo user + sample listings
pnpm dev                             # API on :3000, app on http://localhost:5173
```

Demo login after seeding: **demo@havennest.dev / demo1234**

### Optional services

- **Image uploads:** add your [Cloudinary](https://cloudinary.com) keys to `server/.env`. Without them, uploads return a clear "not configured" message.
- **Google sign-in:** add `VITE_FIREBASE_API_KEY` to `client/.env`. Without it, the Google button is hidden.

## 🧪 Scripts

| Command | What it does |
|---|---|
| `pnpm dev` | Run the API and the app together with hot reload |
| `pnpm test` | Run all tests (API tests use an in-memory MongoDB, no setup needed) |
| `pnpm typecheck` | Strict TypeScript check of both packages |
| `pnpm lint` | ESLint for both packages |
| `pnpm build` | Production build of both packages |

## 🔒 Security notes

- Passwords are hashed with Argon2id (the OWASP-recommended algorithm) and never returned by the API.
- Sessions are JWTs (signed with `jose`) in `httpOnly`, `SameSite=Lax` cookies (secure in production), so JavaScript can't read them.
- Every request body is validated with Zod. Unknown fields are dropped, so a user can't set `owner` on a listing.
- Owner checks on every update and delete; uploads require sign-in and accept only images up to 2 MB.
- Search input is escaped before being used in a database query.

## 📄 License

[MIT](LICENSE) © Linto Babu
