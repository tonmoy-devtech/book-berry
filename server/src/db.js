const { MongoClient, ServerApiVersion } = require("mongodb");

let client;
let db;

async function ensureIndexes(database) {
  // Each user is stored once per email (the upsert in PUT /user/:email relies on it).
  // Non-fatal: an existing database with duplicate emails should still start.
  try {
    await database.collection("userCollection").createIndex({ email: 1 }, { unique: true });
  } catch (error) {
    console.warn(`Could not create unique index on users.email: ${error.message}`);
  }
  await database.collection("orderCollection").createIndex({ email: 1, createdAt: -1 });
}

/**
 * Connects once and keeps the client for the life of the process.
 * `background: true` (serverless) does not wait for the index check, so the first request
 * after a cold start is answered sooner.
 */
async function connectToDatabase({ mongoUri, dbName }, { background = false } = {}) {
  client = new MongoClient(mongoUri, {
    serverApi: {
      version: ServerApiVersion.v1,
      strict: true,
      deprecationErrors: true,
    },
    serverSelectionTimeoutMS: 15000,
    maxIdleTimeMS: 60000,
  });

  await client.connect();
  db = client.db(dbName);

  if (background) {
    ensureIndexes(db).catch((error) => console.warn(`Index check failed: ${error.message}`));
  } else {
    await ensureIndexes(db);
  }
  return db;
}

function getCollections() {
  if (!db) throw new Error("Database is not connected");
  return {
    books: db.collection("booksCollection"),
    users: db.collection("userCollection"),
    orders: db.collection("orderCollection"),
  };
}

async function pingDatabase() {
  if (!db) return false;
  try {
    await db.command({ ping: 1 });
    return true;
  } catch {
    return false;
  }
}

async function closeDatabase() {
  if (client) await client.close();
  client = undefined;
  db = undefined;
}

module.exports = { connectToDatabase, getCollections, pingDatabase, closeDatabase };
