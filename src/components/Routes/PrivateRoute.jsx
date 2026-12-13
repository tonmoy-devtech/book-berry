import { useContext, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Navigate, useLocation } from "react-router-dom";

import { ensureAuthToken, hasFreshAuthToken } from "../../api/auth";
import { AuthContext } from "../Context/AuthProvider";

const PrivateRoute = ({ children }) => {
  const { user, loading } = useContext(AuthContext);
  const location = useLocation();

  // If getting the API token failed at sign-in (e.g. the server was unreachable),
  // try again when a protected page is opened instead of waiting for a reload.
  const needsToken = !loading && !!user && !hasFreshAuthToken(user.email);
  const [tokenChecked, setTokenChecked] = useState(false);

  useEffect(() => {
    if (!needsToken) return;
    let cancelled = false;
    setTokenChecked(false);
    ensureAuthToken(user)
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
  }, [needsToken, user]);

  // `loading` stays true until AuthProvider has obtained the API access token.
  if (loading || (needsToken && !tokenChecked)) {
    return (
      <div className="d-flex mx-auto py-3 text-center">
        <p className="me-2">Loading...</p>{" "}
        <progress className="progress w-56 mt-6 md:mt-10"></progress>
      </div>
    );
  }

  if (user) {
    return children;
  }
  return <Navigate state={{ from: location }} to="/login" replace />;
};

export default PrivateRoute;
