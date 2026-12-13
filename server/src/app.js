const express = require("express");
const compression = require("compression");
const cors = require("cors");
const morgan = require("morgan");
const createError = require("http-errors");
const { createAuth } = require("./middleware/auth");
const { notFound, errorHandler } = require("./middleware/errors");
const { createUserRouter } = require("./routes/users");
const { createBookRouter } = require("./routes/books");
const { pingDatabase } = require("./db");

// Vite picks the next free port (5174, 5175, ...) when 5173 is busy, so outside
// production any loopback origin is accepted. Production uses CORS_ORIGINS only.
const LOOPBACK_ORIGIN = /^http:\/\/(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/;

function isAllowedOrigin(origin, config) {
  if (config.corsOrigins.includes(origin)) return true;
  return !config.isProduction && LOOPBACK_ORIGIN.test(origin);
}

function createApp(config) {
  const app = express();
  const auth = createAuth(config);

  app.disable("x-powered-by");
  app.set("trust proxy", 1); // behind Render's / any PaaS proxy

  // Log first so requests rejected by CORS show up too.
  app.use(morgan(config.isProduction ? "combined" : "dev"));
  app.use(
    cors({
      origin(origin, callback) {
        // Allow non-browser clients (curl, health checks) that send no Origin.
        if (!origin || isAllowedOrigin(origin, config)) return callback(null, true);
        console.warn(`CORS: rejected origin ${origin} (allowed: ${config.corsOrigins.join(", ")})`);
        callback(createError(403, `Origin ${origin} is not allowed by CORS`));
      },
      methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
      allowedHeaders: ["Content-Type", "Authorization"],
    })
  );
  app.use(compression()); // gzip responses over 1 KB (e.g. the book list)
  app.use(express.json({ limit: "100kb" }));

  app.get("/", (req, res) => res.send("Server Connected"));
  app.get("/health", async (req, res) => {
    const db = await pingDatabase();
    res.status(db ? 200 : 503).json({ status: db ? "ok" : "degraded", db });
  });

  app.use("/user", createUserRouter(auth));
  app.use("/books", createBookRouter(auth));

  app.use(notFound);
  app.use(errorHandler);

  return app;
}

module.exports = { createApp };
