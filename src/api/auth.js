import { getAuth } from "firebase/auth";
import app from "../../firebase.config";
import { ACCESS_TOKEN_KEY, apiFetch, getAccessToken } from "./client";

// Reads the payload of our own API token (no verification; the server does that).
const readTokenPayload = (token) => {
  try {
    const payload = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    return JSON.parse(atob(payload));
  } catch {
    return null;
  }
};

// True when the stored API token belongs to `email` and is valid for at least another hour.
export const hasFreshAuthToken = (email) => {
  const token = getAccessToken();
  const payload = token && readTokenPayload(token);
  if (!payload?.email || !email || payload.email !== email.toLowerCase()) return false;
  return payload.exp * 1000 - Date.now() > 60 * 60 * 1000;
};

export const clearAuthToken = () => localStorage.removeItem(ACCESS_TOKEN_KEY);

/**
 * Saves the signed-in Firebase user in the backend and stores the API access token.
 * The Firebase ID token proves who the user is; `profile` may override name/photoURL.
 */
export const setAuthToken = async (firebaseUser, profile = {}) => {
  if (!firebaseUser?.email) {
    throw new Error("This account has no email address, so it cannot be used here.");
  }
  const idToken = await firebaseUser.getIdToken();
  const body = {
    name: profile.name ?? firebaseUser.displayName ?? undefined,
    photoURL: profile.photoURL ?? firebaseUser.photoURL ?? undefined,
  };
  const data = await apiFetch(`/user/${encodeURIComponent(firebaseUser.email)}`, {
    method: "PUT",
    body,
    token: idToken,
  });
  localStorage.setItem(ACCESS_TOKEN_KEY, data.token);
  return data;
};

// Gets a token only if the stored one is missing/stale. Concurrent callers share one request
// (the dashboard layout and its page are both wrapped in PrivateRoute).
let pendingToken = null;
export const ensureAuthToken = (firebaseUser) => {
  if (hasFreshAuthToken(firebaseUser?.email)) return Promise.resolve();
  if (!pendingToken) {
    pendingToken = setAuthToken(firebaseUser).finally(() => {
      pendingToken = null;
    });
  }
  return pendingToken;
};

export const setAuthTokenForSingUp =(user, toast, navigate, from) => {
  return setAuthToken(getAuth(app).currentUser, { name: user.name, photoURL: user.photoURL })
    .then(() => {
      toast.success("Account Created Successfully!!");
      navigate(from, { replace: true });
    })
    .catch((error) => {
      console.error(error);
      toast.error(error.message);
    });
};
