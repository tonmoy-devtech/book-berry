// Turns Firebase Auth error codes into messages a user can act on.
const MESSAGES = {
  "auth/email-already-in-use": "An account with this email already exists. Please log in instead.",
  "auth/invalid-credential": "Incorrect email or password.",
  "auth/invalid-login-credentials": "Incorrect email or password.",
  "auth/wrong-password": "Incorrect email or password.",
  "auth/user-not-found": "No account found with this email. Please sign up first.",
  "auth/invalid-email": "Please enter a valid email address.",
  "auth/weak-password": "Password is too weak. Use at least 6 characters.",
  "auth/too-many-requests": "Too many attempts. Please wait a moment and try again.",
  "auth/network-request-failed": "Network error. Check your connection and try again.",
  "auth/popup-blocked": "The sign-in popup was blocked. Allow popups for this site and try again.",
  "auth/account-exists-with-different-credential":
    "This email is already registered with a different sign-in method. Log in with email and password.",
  "auth/operation-not-allowed": "This sign-in method is turned off for the app. Please use email and password.",
  "auth/unauthorized-domain": "This website address is not allowed to sign in. Please use the official site.",
  "auth/invalid-profile-attribute": "The photo URL is invalid or too long. Use a normal https:// image link.",
  "auth/internal-error":
    "Sign-in failed. If you used Google or GitHub, that option may be unavailable right now; please use email and password.",
};

// Errors that just mean the user closed the popup — nothing to report.
const SILENT = new Set(["auth/popup-closed-by-user", "auth/cancelled-popup-request", "auth/user-cancelled"]);

export const isSilentAuthError = (error) => SILENT.has(error?.code);

export const friendlyAuthError = (error) =>
  MESSAGES[error?.code] || error?.message?.replace(/^Firebase:\s*/, "") || "Something went wrong. Please try again.";
