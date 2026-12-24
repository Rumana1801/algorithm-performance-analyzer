import app from "./app";
import { logger } from "./lib/logger";
import { startCompilation } from "./lib/runner";

const rawPort = process.env["PORT"] ?? "8080";

const port = Number(rawPort);

if (Number.isNaN(port) || port <= 0) {
  throw new Error(`Invalid PORT value: "${rawPort}"`);
}

// Start compiling C++ and Rust sorters in the background
// Sort requests will automatically wait for this to finish
startCompilation()
  .then(() => logger.info("Sorter compilation complete"))
  .catch((err) => logger.error({ err }, "Sorter compilation failed"));

app.listen(port, (err) => {
  if (err) {
    logger.error({ err }, "Error listening on port");
    process.exit(1);
  }

  logger.info({ port }, "Server listening — sorters compiling in background");
});
