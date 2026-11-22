import { Navigate, Outlet, useLocation } from "react-router";
import { useCurrentUser } from "../auth.store";

/** Direct guest links open the sign-in prompt on Home. */
export function RequireAuth() {
  const user = useCurrentUser();
  const location = useLocation();
  if (!user) {
    return <Navigate to="/" replace state={{ signInFor: location.pathname + location.search + location.hash }} />;
  }
  return <Outlet />;
}
