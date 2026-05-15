import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { readFileTool } from "../src/tools/filesystem/read-file.js";
import { listDirTool } from "../src/tools/filesystem/list-dir.js";

const fixtureDir = path.join(process.cwd(), ".tmp", "tests", "filesystem");
const fixtureFile = path.join(fixtureDir, "sample.txt");

test.before(() => {
  fs.mkdirSync(fixtureDir, { recursive: true });
  fs.writeFileSync(fixtureFile, "hello\nworld", "utf8");
});

test("read_file returns content", () => {
  const result = readFileTool({ file_path: fixtureFile });
  assert.equal(result.ok, true);
  assert.match(result.content, /hello/);
});

test("list_dir returns entries", () => {
  const result = listDirTool({ dir_path: fixtureDir });
  assert.equal(result.ok, true);
  assert.equal(result.entries.some((item) => item.name === "sample.txt"), true);
});
