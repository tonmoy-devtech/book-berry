const createError = require("http-errors");
const jwt = require("jsonwebtoken");
const { initializeApp, getApps } = require("firebase-admin/app");
const { getAuth } = require("firebase-admin/auth");

function getBearerToken(req) {
  const header = req.headers.authorization || "";
  const [scheme, token] = header.split(" ");
  if (scheme !== "Bearer" || !token) {
    throw createError(401, "Access token not found, please login again!");
  }
  return token;
}

/**
 * Builds the two auth middlewares used by the API.
 *
 * - verifyFirebaseToken: proves the caller is signed in with Firebase (used only to
 *   issue our own access token). Needs just the Firebase project id, no service account.
 * - verifyJWT: checks the access token issued by PUT /user/:email on every protected route.
 */
function createAuth({ jwtSecret, jwtExpiresIn, firebaseProjectId }) {
  const firebaseApp =
    getApps().find((app) => app.name === "book-berry") ||
    initializeApp({ projectId: firebaseProjectId }, "book-berry");
  const firebaseAuth = getAuth(firebaseApp);

  const verifyFirebaseToken = async (req, res, next) => {
    try {
      const decoded = await firebaseAuth.verifyIdToken(getBearerToken(req));
      if (!decoded.email) {
        throw createError(403, "Your sign-in account has no email address.");
      }
      req.firebaseUser = { uid: decoded.uid, email: decoded.email.toLowerCase() };
      next();
    } catch (error) {
      next(error.status ? error : createError(401, "Invalid or expired sign-in, please login again!"));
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

  const signAccessToken = (email) =>
    jwt.sign({ email }, jwtSecret, { expiresIn: jwtExpiresIn });

  return { verifyFirebaseToken, verifyJWT, signAccessToken };
}

module.exports = { createAuth };
