require("dotenv").config({ path: require("path").join(__dirname, "..", ".env") });

const isProduction = process.env.NODE_ENV === "production";

const required = ["MONGODB_URI", "JWT_SECRET_TOKEN", "FIREBASE_PROJECT_ID"];

function loadConfig() {
  const missing = required.filter((key) => !process.env[key]);
  if (missing.length) {
    throw new Error(
      `Missing required environment variable(s): ${missing.join(", ")}. ` +
        "Copy server/.env.example to server/.env and fill them in."
    );
  }

  // Comma-separated list of origins allowed to call the API from a browser.
  const corsOrigins = (process.env.CORS_ORIGINS || "http://localhost:5173")
    .split(",")
    .map((origin) => origin.trim().replace(/\/$/, ""))
    .filter(Boolean);

  return {
    isProduction,
    port: Number(process.env.PORT) || 5000,
    mongoUri: process.env.MONGODB_URI,
    dbName: process.env.DB_NAME || "bookDB",
    jwtSecret: process.env.JWT_SECRET_TOKEN,
    jwtExpiresIn: process.env.JWT_EXPIRES_IN || "1d",
    firebaseProjectId: process.env.FIREBASE_PROJECT_ID,
    corsOrigins,
  };
}

module.exports = { loadConfig };
