import { createBrowserRouter } from "react-router";
import { RootLayout } from "@/components/layout/RootLayout";
import { RequireAuth } from "@/features/auth/components/RequireAuth";
import { RouteError } from "@/pages/RouteError";

// Each page is loaded on demand, so the first visit downloads only what it needs
const page = (load: () => Promise<{ default: React.ComponentType }>) => async () => ({
  Component: (await load()).default,
});

export const router = createBrowserRouter([
  {
    element: <RootLayout />,
    errorElement: <RouteError />,
    children: [
      { index: true, lazy: page(() => import("@/pages/HomePage")) },
      { path: "about", lazy: page(() => import("@/pages/AboutPage")) },
      { path: "search", lazy: page(() => import("@/features/listings/pages/SearchPage")) },
      { path: "sign-in", lazy: page(() => import("@/features/auth/pages/SignInPage")) },
      { path: "sign-up", lazy: page(() => import("@/features/auth/pages/SignUpPage")) },
      { path: "listings/:id", lazy: page(() => import("@/features/listings/pages/ListingDetailsPage")) },
      {
        element: <RequireAuth />,
        children: [
          { path: "listings/new", lazy: page(() => import("@/features/listings/pages/CreateListingPage")) },
          { path: "listings/:id/edit", lazy: page(() => import("@/features/listings/pages/EditListingPage")) },
          { path: "profile", lazy: page(() => import("@/features/profile/pages/ProfilePage")) },
        ],
      },
      { path: "*", lazy: page(() => import("@/pages/NotFoundPage")) },
    ],
  },
]);
