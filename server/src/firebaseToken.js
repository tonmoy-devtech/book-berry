const jwt = require("jsonwebtoken");

// Verifies Firebase Authentication ID tokens the way Firebase documents it
// (https://firebase.google.com/docs/auth/admin/verify-id-tokens#verify_id_tokens_using_a_third-party_jwt_library),
// with Google's public certificates, instead of loading firebase-admin. firebase-admin pulls in
// ESM-only packages that Vercel's function runtime cannot require(), and it is slow to load.
const CERTS_URL = "https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com";
const CLOCK_TOLERANCE_SEC = 5;

let cache = { certs: null, expiresAt: 0 };

// Google's signing certificates, cached for as long as Google says they are valid.
async function fetchGoogleCerts({ force = false } = {}) {
  if (!force && cache.certs && Date.now() < cache.expiresAt) return cache.certs;
  const res = await fetch(CERTS_URL);
  if (!res.ok) throw new Error(`fetch of Google certificates failed with HTTP ${res.status}`);
  const maxAge = Number(/max-age=(\d+)/.exec(res.headers.get("cache-control") || "")?.[1]) || 3600;
  cache = { certs: await res.json(), expiresAt: Date.now() + maxAge * 1000 };
  return cache.certs;
}

const authError = (code, message) => Object.assign(new Error(message), { code });

/**
 * Returns the token's claims (plus `uid`) if `token` is a valid, unexpired Firebase ID token for
 * `projectId`; throws an Error with a Firebase-style `code` otherwise. `getCerts` is injectable for tests.
 */
async function verifyFirebaseIdToken(token, projectId, { getCerts = fetchGoogleCerts } = {}) {
  if (!projectId) throw authError("auth/invalid-config", "FIREBASE_PROJECT_ID is not set");

  const decoded = jwt.decode(token, { complete: true });
  if (!decoded || typeof decoded.payload !== "object") {
    throw authError("auth/argument-error", "The ID token is not a valid JWT");
  }
  const { kid, alg } = decoded.header || {};
  if (alg !== "RS256" || !kid) throw authError("auth/argument-error", "The ID token has an unexpected header");

  let certs = await getCerts();
  if (!certs[kid]) certs = await getCerts({ force: true }); // Google rotated its keys
  const cert = certs[kid];
  if (!cert) throw authError("auth/invalid-id-token", "The ID token was signed by an unknown key");

  let claims;
  try {
    claims = jwt.verify(token, cert, {
      algorithms: ["RS256"],
      audience: projectId,
      issuer: `https://securetoken.google.com/${projectId}`,
      clockTolerance: CLOCK_TOLERANCE_SEC,
    });
  } catch (error) {
    if (error.name === "TokenExpiredError") throw authError("auth/id-token-expired", "The ID token has expired");
    throw authError("auth/invalid-id-token", error.message);
  }

  if (typeof claims.sub !== "string" || !claims.sub || claims.sub.length > 128) {
    throw authError("auth/invalid-id-token", "The ID token has an invalid subject");
  }
  if (typeof claims.auth_time === "number" && claims.auth_time > Date.now() / 1000 + CLOCK_TOLERANCE_SEC) {
    throw authError("auth/invalid-id-token", "The ID token has an authentication time in the future");
  }
  return { ...claims, uid: claims.sub };
}

module.exports = { verifyFirebaseIdToken, fetchGoogleCerts };
