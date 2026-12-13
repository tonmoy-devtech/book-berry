// One-off migration: the sample books' covers used to be hot-linked from i.ibb.co, which is
// slow and often unreachable. They are now served by the frontend from /covers/*.jpg.
// This repoints any book still using one of those old URLs. Safe to run more than once.
//   npm run migrate:covers
const { loadConfig } = require("../src/config");
const { connectToDatabase, getCollections, closeDatabase } = require("../src/db");

const OLD_TO_NEW = {
  "https://i.ibb.co/BTwN8n1/book1.jpg": "/covers/treasure.jpg",
  "https://i.ibb.co/JtDH5Wj/book2.jpg": "/covers/wolves-of-the-calla.jpg",
  "https://i.ibb.co/M1GRrtt/book3.jpg": "/covers/the-great-shalom.jpg",
  "https://i.ibb.co/RN9Zn8P/book4.jpg": "/covers/the-dark-tower-vi.jpg",
  "https://i.ibb.co/YpcHvtZ/book5.jpg": "/covers/atomic-habits.jpg",
  "https://i.ibb.co/mDrwCvt/book6.jpg": "/covers/the-psychology-of-money.jpg",
};

async function migrate() {
  const config = loadConfig();
  await connectToDatabase(config);
  try {
    const { books } = getCollections();
    let changed = 0;
    for (const [from, to] of Object.entries(OLD_TO_NEW)) {
      const { modifiedCount } = await books.updateMany({ image_url: from }, { $set: { image_url: to } });
      if (modifiedCount) console.log(`  ${to}  (${modifiedCount} book${modifiedCount === 1 ? "" : "s"})`);
      changed += modifiedCount;
    }
    console.log(`Repointed ${changed} cover URL(s).`);
  } finally {
    await closeDatabase();
  }
}

migrate().catch((error) => {
  console.error("Migration failed:", error.message);
  process.exit(1);
});
