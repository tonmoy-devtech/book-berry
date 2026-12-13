// Loads the sample books in data/books.json into an EMPTY books collection.
// Refuses to touch a collection that already has data.
const path = require("path");
const { loadConfig } = require("../src/config");
const { connectToDatabase, getCollections, closeDatabase } = require("../src/db");

async function seed() {
  const config = loadConfig();
  await connectToDatabase(config);
  try {
    const { books } = getCollections();
    const existing = await books.countDocuments();
    if (existing > 0) {
      console.log(`booksCollection already has ${existing} book(s); nothing seeded.`);
      return;
    }
    const data = require(path.join(__dirname, "..", "data", "books.json")).books;
    const result = await books.insertMany(data);
    console.log(`Seeded ${result.insertedCount} book(s) into ${config.dbName}.booksCollection.`);
  } finally {
    await closeDatabase();
  }
}

seed().catch((error) => {
  console.error("Seeding failed:", error.message);
  process.exit(1);
});
