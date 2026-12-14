const { loadConfig } = require("./config");
const { connectToDatabase } = require("./db");
const { createApp } = require("./app");

// Serverless entry (Vercel): the same Express app as index.js, served from /api on the
// frontend's own domain. The app and the MongoDB connection are created on the first
// request and reused while the function instance stays warm.
let ready;

function init() {
  if (!ready) {
    ready = (async () => {
      const config = loadConfig();
      await connectToDatabase(config, { background: true });
      return createApp(config);
    })().catch((error) => {
      ready = undefined; // let the next request try again
      throw error;
    });
  }
  return ready;
}

// Requests arrive as /api/books/... (or, through the vercel.json rewrite, as /api?__path=books/...);
// the Express routes are mounted at the root, so strip the /api prefix.
function toAppUrl(rawUrl) {
  const url = new URL(rawUrl, "http://localhost");
  const rewritten = url.searchParams.get("__path");
  if (rewritten !== null) {
    url.searchParams.delete("__path");
    return `/${rewritten.replace(/^\/+/, "")}${url.search}`;
  }
  const path = url.pathname.replace(/^\/api(?=\/|$)/, "") || "/";
  return `${path}${url.search}`;
}

async function handler(req, res) {
  req.url = toAppUrl(req.url);
  try {
    const app = await init();
    app(req, res);
  } catch (error) {
    console.error("API failed to start:", error.message);
    res.statusCode = 503;
    res.setHeader("Content-Type", "application/json");
    // Outside production, say what is wrong (e.g. a wrong database password) instead of a generic message.
    const detail = /auth/i.test(error.message)
      ? "Database login failed: the password in MONGODB_URI (server/.env) is wrong."
      : error.message;
    const message =
      process.env.NODE_ENV === "production"
        ? "The server is starting up or misconfigured. Please try again shortly."
        : `API cannot start — ${detail}`;
    res.end(JSON.stringify({ message }));
  }
}

module.exports = { handler, toAppUrl };
