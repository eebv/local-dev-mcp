import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { runPowerShellTool } from "../src/tools/shell/run-powershell.js";
import { tailFileTool } from "../src/tools/shell/tail-file.js";
import { getProjectRoot } from "../src/utils/config.js";

const fixtureDir = path.join(process.cwd(), ".tmp", "tests", "shell");
const fixtureFile = path.join(fixtureDir, "log.txt");

test.before(() => {
  fs.mkdirSync(fixtureDir, { recursive: true });
  fs.writeFileSync(fixtureFile, "1\n2\n3\n4\n5\n", "utf8");
});

test("run_powershell executes low-risk command", async () => {
  const result = await runPowerShellTool({
    command: "Write-Output 'ok-from-powershell'",
    cwd: getProjectRoot()
  });
  assert.equal(result.timeout, false);
  assert.match(result.stdout, /ok-from-powershell/);
});

test("tail_file returns last lines", () => {
  const result = tailFileTool({
    file_path: fixtureFile,
    lines: 2
  });
  assert.equal(result.ok, true);
  assert.match(result.content, /4/);
  assert.match(result.content, /5/);
});
