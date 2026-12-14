const createError = require("http-errors");
const jwt = require("jsonwebtoken");

function getBearerToken(req) {
  const header = req.headers.authorization || "";
  const [scheme, token] = header.split(" ");
  if (scheme !== "Bearer" || !token) {
    throw createError(401, "Access token not found, please login again!");
  }
  return token;
}

/**
 * Builds the auth middlewares used by the API.
 *
 * - verifyFirebaseToken: proves the caller is signed in with Firebase (used only to
 *   issue our own access token). Needs just the Firebase project id, no service account.
 * - verifyJWT: checks the access token issued by PUT /user/:email on every protected route.
 * - verifyAdmin: after verifyJWT, only lets admins through (role is signed into the token).
 */
function createAuth({ jwtSecret, jwtExpiresIn, firebaseProjectId }) {
  // firebase-admin is large; load it on the first sign-in instead of at startup so the API
  // (and serverless cold starts) is ready sooner for the public book routes.
  let firebaseAuth;
  const getFirebaseAuth = () => {
    if (!firebaseAuth) {
      const { initializeApp, getApps } = require("firebase-admin/app");
      const { getAuth } = require("firebase-admin/auth");
      const firebaseApp =
        getApps().find((app) => app.name === "book-berry") ||
        initializeApp({ projectId: firebaseProjectId }, "book-berry");
      firebaseAuth = getAuth(firebaseApp);
    }
    return firebaseAuth;
  };

  const verifyFirebaseToken = async (req, res, next) => {
    let auth;
    try {
      auth = getFirebaseAuth();
    } catch (error) {
      // Not the visitor's fault (e.g. firebase-admin missing from the deployment): say so.
      console.error("Firebase Admin could not start:", error);
      return next(createError(500, `Sign-in verification is unavailable on the server (${error.code || error.message}).`));
    }
    try {
      const decoded = await auth.verifyIdToken(getBearerToken(req));
      if (!decoded.email) {
        throw createError(403, "Your sign-in account has no email address.");
      }
      req.firebaseUser = { uid: decoded.uid, email: decoded.email.toLowerCase() };
      next();
    } catch (error) {
      if (error.status) return next(error);
      // Firebase says why it rejected the token (expired, wrong project, malformed...). Log it and
      // include the short code so a misconfiguration can be told apart from a stale login.
      console.warn("Firebase ID token rejected:", error.code, error.message);
      const network = /fetch|network|ENOTFOUND|ETIMEDOUT|ECONNRESET/i.test(String(error.message));
      next(
        network
          ? createError(503, "Could not reach Google to verify the sign-in. Please try again.")
          : createError(401, `Invalid or expired sign-in, please login again! (${error.code || "token rejected"})`)
      );
    }
  };

  const verifyJWT = (req, res, next) => {
    try {
      const decoded = jwt.verify(getBearerToken(req), jwtSecret);
      req.decoded = decoded;
      next();
    } catch (error) {
      next(error.status ? error : createError(401, "Session expired, please login again!"));
    }
  };

  const verifyAdmin = (req, res, next) => {
    if (req.decoded?.role !== "admin") {
      return next(createError(403, "Only admins can do this."));
    }
    next();
  };

  const signAccessToken = (email, role = "user") =>
    jwt.sign({ email, role }, jwtSecret, { expiresIn: jwtExpiresIn });

  return { verifyFirebaseToken, verifyJWT, verifyAdmin, signAccessToken };
}

module.exports = { createAuth };
