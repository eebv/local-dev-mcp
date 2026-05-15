import fs from "node:fs";
import path from "node:path";
import { assertReadablePath } from "../../utils/paths.js";

export function listDirTool({ dir_path }) {
  const safePath = assertReadablePath(dir_path);
  const entries = fs.readdirSync(safePath, { withFileTypes: true })
    .map((entry) => {
      const fullPath = path.join(safePath, entry.name);
      const stat = fs.statSync(fullPath);
      return {
        name: entry.name,
        path: fullPath,
        kind: entry.isDirectory() ? "directory" : "file",
        size: entry.isDirectory() ? null : stat.size,
        modified_at: stat.mtime.toISOString()
      };
    })
    .sort((a, b) => a.name.localeCompare(b.name, "zh-CN"));

  return {
    ok: true,
    path: safePath,
    count: entries.length,
    entries
  };
}
