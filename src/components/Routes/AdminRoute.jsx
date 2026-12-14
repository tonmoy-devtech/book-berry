import { useContext, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Navigate, useLocation } from "react-router-dom";

import { ensureAuthToken, getTokenRole, hasFreshAuthToken } from "../../api/auth";
import { AuthContext } from "../Context/AuthProvider";
import PageLoader from "../Shared/PageLoader";

/**
 * Dashboard guard: signed-out visitors go to the login page, signed-in users without the
 * admin role go back to the shop. (The API checks the role again on every change.)
 */
const AdminRoute = ({ children }) => {
  const { user, loading, refreshRole } = useContext(AuthContext);
  const location = useLocation();

  // If getting the API token failed at sign-in (e.g. the server was unreachable),
  // try again when the dashboard is opened instead of waiting for a reload.
  const needsToken = !loading && !!user && !hasFreshAuthToken(user.email);
  const [tokenChecked, setTokenChecked] = useState(false);

  useEffect(() => {
    if (!needsToken) return;
    let cancelled = false;
    setTokenChecked(false);
    ensureAuthToken(user)
      .then(refreshRole)
      .catch((error) => {
        console.error("Could not get API access token:", error);
        toast.error(error.message, { id: "api-token-error" });
      })
      .finally(() => {
        if (!cancelled) setTokenChecked(true);
      });
    return () => {
      cancelled = true;
    };
  }, [needsToken, user]); // eslint-disable-line react-hooks/exhaustive-deps

  const isAdmin = !!user && getTokenRole(user.email) === "admin";

  useEffect(() => {
    if (!loading && user && !needsToken && !isAdmin) {
      toast.error("The dashboard is for admins only.", { id: "admin-only" });
    }
  }, [loading, user, needsToken, isAdmin]);

  if (loading || (needsToken && !tokenChecked)) return <PageLoader />;
  if (!user) return <Navigate state={{ from: location }} to="/login" replace />;
  if (!isAdmin) return <Navigate to="/" replace />;
  return children;
};

export default AdminRoute;
