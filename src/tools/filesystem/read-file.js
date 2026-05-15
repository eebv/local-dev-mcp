import fs from "node:fs";
import { loadRootsConfig } from "../../utils/config.js";
import { assertReadablePath } from "../../utils/paths.js";

export function readFileTool({ file_path }) {
  const safePath = assertReadablePath(file_path);
  const raw = fs.readFileSync(safePath, "utf8");
  const { read_file_max_chars: maxChars = 12000 } = loadRootsConfig();
  const truncated = raw.length > maxChars;
  const content = truncated ? raw.slice(0, maxChars) : raw;
  return {
    ok: true,
    path: safePath,
    encoding: "utf8",
    size_chars: raw.length,
    truncated,
    content
  };
}
