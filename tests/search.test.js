import test from "node:test";
import assert from "node:assert/strict";
import { searchFilesTool } from "../src/tools/search/search-files.js";
import { getProjectRoot } from "../src/utils/config.js";

test("search_files finds MCP keyword in project context", async () => {
  const result = await searchFilesTool({
    query: "白名单项目",
    root_path: getProjectRoot(),
    file_glob: "*.md"
  });
  assert.equal(result.ok, true);
  assert.ok(result.count >= 1);
});
