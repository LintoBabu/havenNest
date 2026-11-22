import { createBrowserRouter } from "react-router";
import { RootLayout } from "@/components/layout/RootLayout";
import { RequireAuth } from "@/features/auth/components/RequireAuth";
import { useAuthStore } from "@/features/auth/auth.store";
import { listingSearchOptions, readListingSearchParams } from "@/features/listings/listing-search";
import { queryClient } from "@/lib/query-client";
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
      {
        id: "account-access",
        children: [
          { path: "sign-in", lazy: page(() => import("@/features/auth/pages/SignInPage")) },
          { path: "sign-up", lazy: page(() => import("@/features/auth/pages/SignUpPage")) },
          { path: "forgot-password", lazy: page(() => import("@/features/auth/pages/ForgotPasswordPage")) },
          { path: "reset-password", lazy: page(() => import("@/features/auth/pages/ResetPasswordPage")) },
        ],
      },
      {
        element: <RequireAuth />,
        children: [
          { path: "about", lazy: page(() => import("@/pages/AboutPage")) },
          {
            path: "search",
            lazy: page(() => import("@/features/listings/pages/SearchPage")),
            loader: ({ request }) => {
              if (!useAuthStore.getState().user) return null;
              // Start the request alongside the route bundle without holding up the page shell.
              const filters = readListingSearchParams(new URL(request.url).searchParams);
              void queryClient.prefetchInfiniteQuery(listingSearchOptions(filters));
              return null;
            },
            // After entry, the mounted query handles filter changes and keeps previous results visible.
            shouldRevalidate: () => false,
          },
          { path: "listings/:id", lazy: page(() => import("@/features/listings/pages/ListingDetailsPage")) },
          { path: "listings/new", lazy: page(() => import("@/features/listings/pages/CreateListingPage")) },
          { path: "listings/:id/edit", lazy: page(() => import("@/features/listings/pages/EditListingPage")) },
          { path: "profile", lazy: page(() => import("@/features/profile/pages/ProfilePage")) },
          { path: "members/:id", lazy: page(() => import("@/features/profile/pages/MemberProfilePage")) },
          { path: "*", lazy: page(() => import("@/pages/NotFoundPage")) },
        ],
      },
    ],
  },
]);
