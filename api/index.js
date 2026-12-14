// Vercel serverless function: the Book Berry API (server/) served at /api on the site's own domain.
// Required env vars on Vercel: MONGODB_URI, JWT_SECRET_TOKEN, FIREBASE_PROJECT_ID (+ optional DB_NAME, ADMIN_EMAILS).
import api from "../server/src/serverless.js";

export default api.handler;
