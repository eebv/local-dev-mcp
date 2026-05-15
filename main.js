import { startServer } from "./src/server/index.js";

startServer().catch((error) => {
  console.error("[local-dev-mcp] startup failed:", error);
  process.exitCode = 1;
});
