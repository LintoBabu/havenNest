import { useSelector } from "react-redux";
import { Navigate, Outlet, useLocation } from "react-router-dom";

export default function PrivateRoute() {
  const { currentUser } = useSelector((state) => state.user);
  const location = useLocation();
  // Remember where the user was going, so sign-in can send them back there
  return currentUser ? <Outlet /> : <Navigate to="/signin" replace state={{ from: location.pathname }} />;
}
