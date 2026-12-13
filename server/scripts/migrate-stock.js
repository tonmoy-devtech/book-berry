// One-off migration: gives every book that has no stock yet a stock quantity.
// Books that match a title in data/books.json get that quantity; others get the default.
// Books that already have stock are never touched, so it is safe to run more than once.
//   npm run migrate:stock            (default quantity 10)
//   npm run migrate:stock -- 20      (default quantity 20)
const path = require("path");
const { loadConfig } = require("../src/config");
const { connectToDatabase, getCollections, closeDatabase } = require("../src/db");

async function migrate() {
  const defaultQuantity = Number(process.argv[2] ?? 10);
  if (!Number.isInteger(defaultQuantity) || defaultQuantity < 0) {
    throw new Error("Default quantity must be a whole number of 0 or more");
  }

  const seedStock = new Map(
    require(path.join(__dirname, "..", "data", "books.json")).books.map((b) => [b.title, b.stock?.quantity])
  );

  const config = loadConfig();
  await connectToDatabase(config);
  try {
    const { books } = getCollections();
    const missing = await books.find({ "stock.quantity": { $exists: false } }, { projection: { title: 1 } }).toArray();
    for (const book of missing) {
      const quantity = Number.isInteger(seedStock.get(book.title)) ? seedStock.get(book.title) : defaultQuantity;
      await books.updateOne({ _id: book._id, "stock.quantity": { $exists: false } }, { $set: { stock: { quantity } } });
      console.log(`  ${book.title}: ${quantity}`);
    }
    console.log(`Stock added to ${missing.length} book(s).`);
  } finally {
    await closeDatabase();
  }
}

migrate().catch((error) => {
  console.error("Migration failed:", error.message);
  process.exit(1);
});
