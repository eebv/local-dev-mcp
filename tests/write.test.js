import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { writeFileTool } from "../src/tools/filesystem/write-file.js";
import { applyPatchFileTool } from "../src/tools/filesystem/apply-patch-file.js";

const fixtureDir = path.join(process.cwd(), ".tmp", "tests", "write");
const writeTarget = path.join(fixtureDir, "write-target.txt");
const patchTarget = path.join(fixtureDir, "patch-target.txt");

test.before(() => {
  fs.mkdirSync(fixtureDir, { recursive: true });
});

test("write_file overwrites file content", () => {
  const result = writeFileTool({
    file_path: writeTarget,
    content: "alpha\nbeta",
    create_dirs: true,
    mode: "overwrite"
  });
  assert.equal(result.ok, true);
  assert.equal(fs.readFileSync(writeTarget, "utf8"), "alpha\nbeta");
});

test("apply_patch_file replaces matched text", () => {
  fs.writeFileSync(patchTarget, "hello world\nhello mcp\n", "utf8");
  const result = applyPatchFileTool({
    file_path: patchTarget,
    patches: [
      {
        old_text: "hello world",
        new_text: "hello codex"
      },
      {
        old_text: "hello mcp",
        new_text: "hello local-dev-mcp"
      }
    ]
  });
  assert.equal(result.ok, true);
  const content = fs.readFileSync(patchTarget, "utf8");
  assert.match(content, /hello codex/);
  assert.match(content, /hello local-dev-mcp/);
});

test("apply_patch_file dry_run does not write file", () => {
  fs.writeFileSync(patchTarget, "one two three", "utf8");
  const result = applyPatchFileTool({
    file_path: patchTarget,
    dry_run: true,
    patches: [
      {
        old_text: "two",
        new_text: "TWO"
      }
    ]
  });
  assert.equal(result.ok, true);
  assert.equal(result.changed, true);
  assert.equal(fs.readFileSync(patchTarget, "utf8"), "one two three");
});
