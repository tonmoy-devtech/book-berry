const express = require("express");
const compression = require("compression");
const cors = require("cors");
const morgan = require("morgan");
const createError = require("http-errors");
const { createAuth } = require("./middleware/auth");
const { notFound, errorHandler } = require("./middleware/errors");
const { createUserRouter } = require("./routes/users");
const { createBookRouter } = require("./routes/books");
const { createOrderRouter } = require("./routes/orders");
const { pingDatabase } = require("./db");

// Vite picks the next free port (5174, 5175, ...) when 5173 is busy, so outside
// production any loopback origin is accepted. Production uses CORS_ORIGINS only.
const LOOPBACK_ORIGIN = /^http:\/\/(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/;

function isAllowedOrigin(origin, config, req) {
  if (config.corsOrigins.includes(origin)) return true;
  // Same origin: the frontend and the API are served from one Vercel domain (incl. previews).
  if (origin === `${req.protocol}://${req.get("host")}`) return true;
  return !config.isProduction && LOOPBACK_ORIGIN.test(origin);
}

function createApp(config) {
  const app = express();
  const auth = createAuth(config);

  app.disable("x-powered-by");
  app.set("trust proxy", 1); // behind Vercel's (or any PaaS) proxy

  // Log first so requests rejected by CORS show up too.
  app.use(morgan(config.isProduction ? "combined" : "dev"));
  app.use(
    cors((req, callback) => {
      const origin = req.get("origin");
      // Allow non-browser clients (curl, health checks) that send no Origin.
      if (origin && !isAllowedOrigin(origin, config, req)) {
        console.warn(`CORS: rejected origin ${origin} (allowed: ${config.corsOrigins.join(", ")})`);
        return callback(createError(403, `Origin ${origin} is not allowed by CORS`));
      }
      callback(null, {
        origin: true,
        methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
        allowedHeaders: ["Content-Type", "Authorization"],
      });
    })
  );
  app.use(compression()); // gzip responses over 1 KB (e.g. the book list)
  app.use(express.json({ limit: "100kb" }));

  app.get("/", (req, res) => res.send("Server Connected"));
  app.get("/health", async (req, res) => {
    const db = await pingDatabase();
    res.status(db ? 200 : 503).json({ status: db ? "ok" : "degraded", db });
  });

  app.use("/user", createUserRouter(auth, config));
  app.use("/books", createBookRouter(auth));
  app.use("/orders", createOrderRouter(auth));

  app.use(notFound);
  app.use(errorHandler);

  return app;
}

module.exports = { createApp };
