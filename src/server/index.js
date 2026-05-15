import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { registerTools } from "./register-tools.js";

export async function startServer() {
  const server = new McpServer({
    name: "local-dev-mcp",
    version: "0.1.0"
  });

  registerTools(server);

  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("[local-dev-mcp] stdio server started");
}
