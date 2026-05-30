import app from "./app.js";
import { connectDatabase } from "./config/db.js";
import { env } from "./config/env.js";

async function startServer() {
  await connectDatabase();

  app.listen(env.port, () => {
    console.log(`ScanPass API running at http://localhost:${env.port}`);
  });
}

startServer().catch((error) => {
  console.error("Could not start ScanPass API", error);
  process.exit(1);
});
