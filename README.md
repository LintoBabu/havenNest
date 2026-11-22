# 🏠 Real Estate Marketplace (MERN)

A full-stack property listing app. Users sign up with email or Google, then create,
manage and delete listings with photos.

![MongoDB](https://img.shields.io/badge/MongoDB-47A248?logo=mongodb&logoColor=white)
![Express](https://img.shields.io/badge/Express-000000?logo=express&logoColor=white)
![React](https://img.shields.io/badge/React-20232A?logo=react&logoColor=61DAFB)
![Node.js](https://img.shields.io/badge/Node.js-339933?logo=nodedotjs&logoColor=white)
![Redux](https://img.shields.io/badge/Redux_Toolkit-764ABC?logo=redux&logoColor=white)
![Tailwind](https://img.shields.io/badge/Tailwind_CSS-06B6D4?logo=tailwindcss&logoColor=white)

## ✨ Features

- **Authentication:** email/password sign-up with bcrypt-hashed passwords, plus Google sign-in through Firebase.
- **Secure sessions:** JWT stored in an `httpOnly` cookie, checked by middleware on protected routes.
- **Listings:** create and delete property listings with price, discount, bedrooms, bathrooms, parking, furnished and offer details.
- **Image uploads:** photos go to Cloudinary through Multer.
- **Profiles:** users can update or delete their account and see their own listings.
- **Client state:** Redux Toolkit with `redux-persist`, so users stay signed in across reloads.
- **Protected pages:** private routes in React Router.

## 🧱 Architecture

```
client/  React + Vite + Tailwind, Redux Toolkit, React Router
  └─ /api/* is proxied to the Express server in development
api/     Express REST API
  ├─ routes/       auth, user, listing, upload
  ├─ controllers/  request handling
  ├─ models/       Mongoose: User, Listing
  └─ utils/        JWT check, Cloudinary config, error helper
```

### API

| Method | Endpoint | Auth |
|---|---|---|
| POST | `/api/auth/signup` | – |
| POST | `/api/auth/signin` | – |
| POST | `/api/auth/google` | – |
| GET | `/api/auth/signout` | – |
| POST | `/api/user/update/:id` | ✅ |
| DELETE | `/api/user/delete/:id` | ✅ |
| GET | `/api/user/listings/:id` | ✅ |
| POST | `/api/listing/create` | ✅ |
| DELETE | `/api/listing/delete/:id` | ✅ |
| POST | `/api/upload` | ✅ |

## 🚀 Run locally

Create a `.env` file in the project root:

```
MONGO=mongodb+srv://...
JWT_SECRET=any-long-random-string
CLOUDINARY_CLOUD_NAME=...
CLOUDINARY_API_KEY=...
CLOUDINARY_API_SECRET=...
```

and `client/.env`:

```
VITE_FIREBASE_API_KEY=...
```

Then:

```
npm install
npm run dev              # API on http://localhost:3000

cd client
npm install
npm run dev              # app on http://localhost:5173
```
