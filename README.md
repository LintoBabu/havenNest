# 🏡 HavenNest: Real Estate Marketplace

A full-stack property marketplace where people rent or buy homes directly from their owners.
Owners list a home with photos in minutes. Guests can preview HavenNest on Home, and signed-in members can search, filter and get in touch.

[![CI](https://github.com/LintoBabu/havenNest/actions/workflows/ci.yml/badge.svg)](https://github.com/LintoBabu/havenNest/actions/workflows/ci.yml)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white)
![React](https://img.shields.io/badge/React-19-20232A?logo=react&logoColor=61DAFB)
![Express](https://img.shields.io/badge/Express-5-000000?logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-7-47A248?logo=mongodb&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?logo=tailwindcss&logoColor=white)
![License](https://img.shields.io/badge/license-MIT-blue)

![Home page](docs/screenshots/home.jpg)

| Family-friendly apartments (dark mode) | Rental listing details |
|---|---|
| ![Search page in dark mode](docs/screenshots/search-dark.jpg) | ![Listing page](docs/screenshots/listing.jpg) |

## ✨ Features

- **Home page:** hero search, special offers, **browse by city** tiles with live counts, latest rentals and sales.
- **Guest access.** Explore previews and search suggestions on Home. Opening search results, a listing, or another member page prompts you to sign in or create an account, then continues to your destination.
- **Browse and search.** Search by title, description or address, with suggestions as you type. Filter by rent or sale, property type, family-friendly rentals, offers, parking or furnishing. Sort by date or price and load more results. The URL preserves filters for sharing.
- **Listing cards and details.** Cards show property type, built-up area and a deposit or possession summary. Detail pages include the full rent or sale terms, a photo gallery, saving and sharing, owner enquiries, similar homes, and an EMI calculator for sales.
- **Owner tools.** Create and edit apartments, houses, villas or studios with a built-up area in sq ft. Rental listings have fields for the deposit, monthly maintenance, availability and preferred tenants. Sale listings have fields for price negotiation, possession and property age. Owners can upload photos by drag and drop, choose a cover, and delete listings with confirmation.
- **Accounts.** Sign up with a live password-strength meter, sign in with an email or username, or try the one-click demo account. Password recovery uses an expiring, single-use email link when mail delivery is configured. Google sign-in is optional. Accounts start with an illustrated avatar and support photo uploads.
- **Profile dashboard.** Use *Edit details* to change your optional display name, unique username or email. Your display name appears on your profile and in enquiries, with your username used when a display name is missing. Changing your email or password requires your current password. Manage your photo and account deletion under *Account*. Listings, saved homes and enquiries have their own tabs.
- **Member profiles.** Open a member from an enquiry or a listing to see their public profile details and listings. The profile view is available to signed-in users.
- **Enquiries.** Send questions to listing owners, review received and sent messages, and delete your copy of an enquiry. The other participant keeps their copy until they delete it too.
- **Made for India:** prices in rupees with Indian digit grouping (₹1,45,00,000), shown as lakh and crore on cards (₹45 L, ₹1.2 Cr).
- **Polished UI:** responsive down to phone size, device theme by default with a saved Light or Dark choice, accessible Radix dropdowns, account menu and dialogs, ₹ price inputs with live Indian formatting, steppers, skeleton loaders and toasts.
- **Loading behavior.** Search requests the first page while the route code loads and keeps the current cards visible when filters change. Responsive photos use CDN resizing on supported hosts, and cards below the first result use native lazy loading. The account pages use one responsive photo on desktop and skip the download on smaller screens.
- **Realistic demo data.** `pnpm seed` creates 24 homes across Kerala, Bengaluru and Chennai from four owners, with photos, rupee prices, built-up areas, and rental or sale terms.

## 🧱 Tech stack

| | |
|---|---|
| **Client** | React 19 + React Compiler, TypeScript 7, Vite 8 (Rolldown), React Router 8 (lazy routes), TanStack Query 5, Zustand 5, React Hook Form + Zod 4, Tailwind CSS v4, lucide icons, sonner |
| **Server** | Node.js 26 LTS, Express 5, TypeScript 7, Zod 4 request validation, Mongoose 9, JWT via `jose` in httpOnly cookies, Argon2id password hashing, Multer with Vercel Blob or Cloudinary |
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
│   └── tests/                  API integration tests
├── docker-compose.yml          local MongoDB
└── .github/workflows/ci.yml    type check, lint, test, build
```

## 🔌 API

All responses are JSON. Errors always look like `{ "success": false, "statusCode": 400, "message": "…" }`.

| Method | Endpoint | Auth | Description |
|---|---|:---:|---|
| `POST` | `/api/auth/sign-up` | | Create an account (signs you in) |
| `POST` | `/api/auth/sign-in` | | Sign in with an email or username and password |
| `POST` | `/api/auth/forgot-password` | | Request a reset link with an email address or username |
| `POST` | `/api/auth/reset-password` | | Set a new password with the emailed token and sign out existing sessions |
| `POST` | `/api/auth/google` | | Sign in with a verified Firebase Google ID token |
| `POST` | `/api/auth/sign-out` | | Clear the session cookie |
| `GET` | `/api/auth/me` | ✅ | The signed-in user |
| `GET` | `/api/listings` | | Search with `q`, `type`, `propertyType`, `tenants`, `offer`, `parking`, `furnished`, `sort`, `page` and `limit` |
| `GET` | `/api/listings/:id` | | One listing |
| `POST` | `/api/listings` | ✅ | Create a listing |
| `PATCH` | `/api/listings/:id` | ✅ owner | Update a listing |
| `DELETE` | `/api/listings/:id` | ✅ owner | Delete a listing |
| `GET` | `/api/users/:id` | ✅ | Public contact details of a user |
| `GET` | `/api/users/:id/profile` | ✅ | Member name, username, photo, join date and listings |
| `PATCH` | `/api/users/:id` | ✅ self | Update your profile |
| `DELETE` | `/api/users/:id` | ✅ self | Delete your account and listings |
| `GET` | `/api/users/:id/listings` | ✅ self | Your listings |
| `GET` | `/api/listings/cities` | | Listing counts per city, with a cover photo |
| `GET` | `/api/me/saved` · `/api/me/saved/ids` | ✅ | Your saved homes |
| `PUT` / `DELETE` | `/api/me/saved/:listingId` | ✅ | Save / unsave a home |
| `POST` | `/api/enquiries/:listingId` | ✅ | Send an enquiry to the owner |
| `GET` | `/api/enquiries/received` · `/sent` | ✅ | Your enquiry inbox and outbox |
| `POST` | `/api/enquiries/:id/read` | ✅ recipient | Mark an enquiry as read |
| `DELETE` | `/api/enquiries/:id` | ✅ participant | Delete your copy of an enquiry |
| `POST` | `/api/uploads` | ✅ | Upload an image (`multipart`, field `image`, ≤ 2 MB) |

### Listing fields and filters

| Applies to | Fields |
|---|---|
| All new listings | `propertyType` accepts `apartment`, `house`, `villa` or `studio`. `area` is a whole number from 100 to 100,000 sq ft. |
| Rent | `deposit` and monthly `maintenance` are whole rupee amounts. `availableFrom` accepts a date such as `2026-12-01` or `null` to reset to the current date in India. `preferredTenants` accepts `any`, `family`, `bachelors` or `company`. Omitted values on creation default to ₹0, ₹0, today and `any`. |
| Sale | `negotiable` is a boolean. `possession` accepts `ready` or `under-construction`. `propertyAge` accepts `new`, `under-5`, `5-10` or `10-plus`. Omitted values on creation default to `false`, `ready` and `new`. |

Switching between rent and sale clears the fields from the former listing type. Older listings can still be browsed when their property type or area is missing. The edit form asks the owner to fill in those fields before saving. If one update commits while another is saving an older version of the same listing, the older update receives `409 Conflict`.

For example, `GET /api/listings?type=rent&propertyType=apartment&tenants=family` returns apartments whose owners selected either `family` or `any`. The API also supports `tenants=bachelors` and `tenants=company` for rental searches.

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

Re-running `pnpm seed` replaces listings and enquiries associated with the demo owners. Use it with a development database.

Usernames and emails must be unique regardless of letter case. When upgrading an existing database, resolve any usernames that differ only by case before starting the new API so MongoDB can build the unique index.

### Optional services

- **Image uploads.** Set `BLOB_READ_WRITE_TOKEN` for a public Vercel Blob store or add your [Cloudinary](https://cloudinary.com) keys to `server/.env`. The demo uses Vercel Blob. Listing photos and profile pictures are served through public image URLs.
- **Google sign-in.** Set `VITE_FIREBASE_API_KEY` in `client/.env` and `FIREBASE_PROJECT_ID` in `server/.env` for the same Firebase project. The client hides the button when its API key is absent.
- **Password reset email.** Set `RESEND_API_KEY` and `PASSWORD_RESET_FROM` in `server/.env` using a verified sender with [Resend](https://resend.com). Set `CLIENT_URL` to the app's HTTPS URL in production. Reset links expire after 30 minutes. If you forget your email, you can sign in with your username. A password reset still needs access to the account's email inbox.

## Demo deployment on Vercel

The [live HavenNest demo](https://havennest.vercel.app/) and its [API](https://havennest.vercel.app/api/health) share one Vercel project that tracks `main`. The MongoDB Atlas demo database contains sample listings.

Link one Vercel project to the repository root. The Vercel config builds React into `client/dist` for the CDN and rewrites browser routes to the React entry point. A catch-all function under `api/` sends API requests to the existing Express entry point in `server/index.ts`.

Run `pnpm seed` against the dedicated demo database to populate the sample listings and accounts. The seed replaces demo listings and enquiries, so keep it separate from real data.

Configure `MONGO_URI` or the Atlas integration's `MONGODB_URI`, a sensitive `JWT_SECRET`, `NODE_ENV=production`, and `CLIENT_URL` set to the public HTTPS origin. Set `MONGO_DB_NAME` when the MongoDB URI does not name the intended database.

Connect a [public Vercel Blob store](https://vercel.com/docs/vercel-blob/public-storage) to the project for production uploads. Vercel supplies `BLOB_READ_WRITE_TOKEN` to Express. The upload endpoint accepts JPG, PNG, WebP and AVIF images up to 2 MB.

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
