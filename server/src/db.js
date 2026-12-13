const { MongoClient, ServerApiVersion } = require("mongodb");

let client;
let db;

async function connectToDatabase({ mongoUri, dbName }) {
  client = new MongoClient(mongoUri, {
    serverApi: {
      version: ServerApiVersion.v1,
      strict: true,
      deprecationErrors: true,
    },
    serverSelectionTimeoutMS: 15000,
  });

  await client.connect();
  db = client.db(dbName);
  await db.command({ ping: 1 });

  // Each user is stored once per email (the upsert in PUT /user/:email relies on it).
  // Non-fatal: an existing database with duplicate emails should still start.
  try {
    await db.collection("userCollection").createIndex({ email: 1 }, { unique: true });
  } catch (error) {
    console.warn(`Could not create unique index on users.email: ${error.message}`);
  }
  await db.collection("orderCollection").createIndex({ email: 1, createdAt: -1 });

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
