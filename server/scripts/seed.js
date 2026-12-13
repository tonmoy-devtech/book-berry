// Loads the sample books in data/books.json into the books collection.
// Only inserts books whose title is not already there, so it is safe to run again after new
// books are added to the file. Existing books are never modified or deleted.
const path = require("path");
const { loadConfig } = require("../src/config");
const { connectToDatabase, getCollections, closeDatabase } = require("../src/db");

async function seed() {
  const config = loadConfig();
  await connectToDatabase(config);
  try {
    const { books } = getCollections();
    const data = require(path.join(__dirname, "..", "data", "books.json")).books;
    // find() rather than distinct(): distinct is not in the Stable API the client is pinned to.
    const found = await books
      .find({ title: { $in: data.map((b) => b.title) } }, { projection: { _id: 0, title: 1 } })
      .toArray();
    const existing = new Set(found.map((b) => b.title));
    const missing = data.filter((b) => !existing.has(b.title));
    if (missing.length === 0) {
      console.log(`All ${data.length} sample book(s) are already in ${config.dbName}.booksCollection; nothing seeded.`);
      return;
    }
    const result = await books.insertMany(missing);
    console.log(`Seeded ${result.insertedCount} book(s) into ${config.dbName}.booksCollection:`);
    missing.forEach((b) => console.log(`  ${b.title}`));
  } finally {
    await closeDatabase();
  }
}

seed().catch((error) => {
  console.error("Seeding failed:", error.message);
  process.exit(1);
});
