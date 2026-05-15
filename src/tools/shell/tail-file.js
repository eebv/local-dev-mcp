import fs from "node:fs";
import { loadRootsConfig } from "../../utils/config.js";
import { assertReadablePath } from "../../utils/paths.js";

export function tailFileTool({ file_path, lines = 80 }) {
  const safePath = assertReadablePath(file_path);
  const raw = fs.readFileSync(safePath, "utf8");
  const { tail_file_max_lines: maxLines = 200 } = loadRootsConfig();
  const actualLines = Math.min(lines, maxLines);
  const allLines = raw.split(/\r?\n/);
  if (allLines.length > 0 && allLines[allLines.length - 1] === "") {
    allLines.pop();
  }
  const content = allLines.slice(-actualLines).join("\n");
  return {
    ok: true,
    path: safePath,
    requested_lines: lines,
    returned_lines: actualLines,
    content
  };
}
