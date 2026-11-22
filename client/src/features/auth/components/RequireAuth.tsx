import { Navigate, Outlet, useLocation } from "react-router";
import { useCurrentUser } from "../auth.store";

/** Route guard: sends signed-out visitors to sign-in, then back to where they were going. */
export function RequireAuth() {
  const user = useCurrentUser();
  const location = useLocation();
  if (!user) {
    return <Navigate to="/sign-in" replace state={{ from: location.pathname + location.search + location.hash }} />;
  }
  return <Outlet />;
}
