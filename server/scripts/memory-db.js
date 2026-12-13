
const { MongoMemoryServer } = require("mongodb-memory-server");

const port = Number(process.env.MEMORY_DB_PORT) || 27018;

(async () => {
  const mongod = await MongoMemoryServer.create({ instance: { port } });
  console.log(`In-memory MongoDB running at ${mongod.getUri()}`);
  console.log("Press Ctrl+C to stop (all data will be discarded).");

  const stop = async () => {
    await mongod.stop();
    process.exit(0);
  };
  process.on("SIGINT", stop);
  process.on("SIGTERM", stop);
})().catch((error) => {
  console.error("Could not start in-memory MongoDB:", error.message);
  process.exit(1);
});
