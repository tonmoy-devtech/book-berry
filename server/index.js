const { loadConfig } = require("./src/config");
const { connectToDatabase, closeDatabase } = require("./src/db");
const { createApp } = require("./src/app");

async function start() {
  const config = loadConfig();

  // Connect first: if the database is unreachable the process exits with an error
  // instead of serving an API whose data routes silently 404.
  await connectToDatabase(config);
  console.log(`MongoDB connected (database: ${config.dbName})`);

  const app = createApp(config);
  const server = app.listen(config.port, () => {
    console.log(`Book Berry API listening on port ${config.port}`);
  });

  const shutdown = (signal) => {
    console.log(`${signal} received, shutting down`);
    server.close(() => closeDatabase().finally(() => process.exit(0)));
  };
  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
}

start().catch((error) => {
  console.error("Failed to start server:", error.message);
  process.exit(1);
});
