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
    // Say what kind of problem it is (never secret values) so a broken deploy is easy to fix.
    const message = /Missing required environment variable/.test(error.message)
      ? `API cannot start: ${error.message.split(". Copy")[0]} — add it in Vercel > Settings > Environment Variables and redeploy.`
      : /auth/i.test(error.message)
        ? "API cannot start: database login failed — check the password in MONGODB_URI (special characters must be URL-encoded, e.g. # as %23)."
        : /Server selection|ENOTFOUND|ETIMEDOUT|ECONNREFUSED|timed out/i.test(error.message)
          ? "API cannot start: cannot reach the database — in MongoDB Atlas > Network Access allow 0.0.0.0/0, and check the host in MONGODB_URI."
          : "API cannot start: the server is misconfigured. Check the function logs.";
    res.end(JSON.stringify({ message }));
  }
}

module.exports = { handler, toAppUrl };
