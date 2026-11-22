# 🏡 HavenNest: Real Estate Marketplace

A full-stack property marketplace where people rent or buy homes directly from their owners.
Owners list a home with photos in minutes, and anyone can search, filter and get in touch.

[![CI](https://github.com/LintoBabu/real-estate-mern/actions/workflows/ci.yml/badge.svg)](https://github.com/LintoBabu/real-estate-mern/actions/workflows/ci.yml)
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

- **Browse and search:** keyword search across title, description and address. You can filter by rent or buy, offers, parking and furnished, sort by date or price, and load more results. Filters live in the URL, so every search can be shared.
- **Listing pages:** a photo grid with a full-screen viewer (keyboard arrows and Esc work), key facts, price with discount, copy-link, and a way to contact the owner.
- **Owner tools:** create and edit listings with drag-and-drop photo upload (pick any photo as the cover) and live form validation. You can also delete a listing, with a confirmation step.
- **Accounts:** sign up, sign in, and optional Google sign-in. You can edit your profile and photo, change your password, and delete your account (which also removes your listings).
- **Polished UI:** responsive down to phone size, light/dark/system theme without a flash on load, skeleton loaders, toast notifications, accessible dialogs and form errors, and code-split pages.

## 🧱 Tech stack

| | |
|---|---|
| **Client** | React 19, TypeScript, Vite, React Router 7 (lazy routes), TanStack Query, Zustand, React Hook Form + Zod, Tailwind CSS v4, lucide icons, sonner |
| **Server** | Node.js 22, Express 5, TypeScript, Zod request validation, Mongoose, JWT in httpOnly cookies, bcrypt, Multer + Cloudinary |
| **Quality** | Strict TypeScript, ESLint, Vitest + Supertest (API on in-memory MongoDB), React Testing Library, GitHub Actions CI |
| **Tooling** | npm workspaces (one install, one `dev` command), Docker Compose for MongoDB, seed script |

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
│   └── tests/                  53 API tests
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
| `POST` | `/api/uploads` | ✅ | Upload an image (`multipart`, field `image`, ≤ 2 MB) |

## 🚀 Getting started

**Requirements:** Node.js 22+ and Docker (or any MongoDB).

```bash
git clone https://github.com/LintoBabu/real-estate-mern.git
cd real-estate-mern
npm install

cp server/.env.example server/.env   # defaults work as-is for local development
npm run db:up                        # start MongoDB in Docker
npm run seed                         # optional: demo user + sample listings
npm run dev                          # API on :3000, app on http://localhost:5173
```

Demo login after seeding: **demo@havennest.dev / demo1234**

### Optional services

- **Image uploads:** add your [Cloudinary](https://cloudinary.com) keys to `server/.env`. Without them, uploads return a clear "not configured" message.
- **Google sign-in:** add `VITE_FIREBASE_API_KEY` to `client/.env`. Without it, the Google button is hidden.

## 🧪 Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Run the API and the app together with hot reload |
| `npm test` | Run all tests (API tests use an in-memory MongoDB, no setup needed) |
| `npm run typecheck` | Strict TypeScript check of both packages |
| `npm run lint` | ESLint for both packages |
| `npm run build` | Production build of both packages |

## 🔒 Security notes

- Passwords are hashed with bcrypt and never returned by the API.
- Sessions are JWTs in `httpOnly`, `SameSite=Lax` cookies (secure in production), so JavaScript can't read them.
- Every request body is validated with Zod. Unknown fields are dropped, so a user can't set `owner` on a listing.
- Owner checks on every update and delete; uploads require sign-in and accept only images up to 2 MB.
- Search input is escaped before being used in a database query.

## 📄 License

[MIT](LICENSE) © Linto Babu
