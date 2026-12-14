// Development only: lets `npm run dev` (Vite) serve the API at /api, exactly like Vercel does in
// production, so no second terminal / port 5000 server is needed.
//
// If MONGODB_URI (server/.env) points at a MongoDB on this machine that isn't running, a
// throwaway in-memory MongoDB is started on that port and filled with server/data/books.json.
// Point MONGODB_URI at your Atlas cluster to work with the real data instead.
const net = require("net");
const path = require("path");
const ENV_FILE = path.join(__dirname, ".env");
// override: Vite restarts in the same process, so an edited server/.env must replace old values.
require("dotenv").config({ path: ENV_FILE, override: true });

const LOCAL_HOSTS = new Set(["127.0.0.1", "localhost", "::1", "[::1]"]);

function localTarget(uri) {
  try {
    const url = new URL(uri);
    if (url.protocol !== "mongodb:" || !LOCAL_HOSTS.has(url.hostname)) return null;
    return { host: url.hostname.replace(/^\[|\]$/g, ""), port: Number(url.port) || 27017 };
  } catch {
    return null;
  }
}

function isListening({ host, port }) {
  return new Promise((resolve) => {
    const socket = net.connect({ host, port });
    socket.setTimeout(1000);
    socket.once("connect", () => (socket.destroy(), resolve(true)));
    socket.once("timeout", () => (socket.destroy(), resolve(false)));
    socket.once("error", () => resolve(false));
  });
}

async function seedSampleBooks(uri, dbName) {
  const { MongoClient } = require("mongodb");
  const client = await MongoClient.connect(uri);
  try {
    const books = client.db(dbName).collection("booksCollection");
    if ((await books.countDocuments()) === 0) {
      const data = require("./data/books.json").books;
      await books.insertMany(data);
      console.log(`[dev-api] Seeded ${data.length} sample books into the in-memory database.`);
    }
  } finally {
    await client.close();
  }
}

let memoryServer;

async function ensureLocalDatabase() {
  const uri = process.env.MONGODB_URI;
  const target = uri && localTarget(uri);
  if (!target || (await isListening(target))) return;

  const { MongoMemoryServer } = require("mongodb-memory-server");
  memoryServer = await MongoMemoryServer.create({ instance: { port: target.port, ip: target.host } });
  console.log(`[dev-api] Started a throwaway in-memory MongoDB at ${uri} (data is lost when Vite stops).`);
  await seedSampleBooks(uri, process.env.DB_NAME || "bookDB");
  const stop = () => memoryServer?.stop().catch(() => {});
  process.once("exit", stop);
  process.once("SIGINT", () => stop().finally(() => process.exit(0)));
  process.once("SIGTERM", () => stop().finally(() => process.exit(0)));
}

/** Connect-style middleware for Vite's dev server, mounted at /api. */
function createDevApi() {
  const ready = ensureLocalDatabase().catch((error) => {
    console.error(`[dev-api] Could not start the local database: ${error.message}`);
  });
  // Required per request so edits to server/src take effect after reloadApi() (no restart).
  return (req, res) => {
    ready.then(() => require("./src/serverless").handler(req, res));
  };
}

const SRC_DIR = path.join(__dirname, "src") + path.sep;

// Forget the cached API code; the next request loads the edited files (and reconnects).
function reloadApi() {
  let cleared = 0;
  for (const key of Object.keys(require.cache)) {
    if (key.startsWith(SRC_DIR)) {
      delete require.cache[key];
      cleared += 1;
    }
  }
  if (cleared) console.log("[dev-api] server/src changed — API code reloaded.");
}

module.exports = { createDevApi, reloadApi, SRC_DIR, ENV_FILE };
