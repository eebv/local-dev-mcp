import fs from "node:fs";
import path from "node:path";
import { assertWritablePath } from "../../utils/paths.js";

export function writeFileTool({
  file_path,
  content,
  create_dirs = true,
  mode = "overwrite"
}) {
  const safePath = assertWritablePath(file_path);
  const parentDir = path.dirname(safePath);

  if (create_dirs) {
    fs.mkdirSync(parentDir, { recursive: true });
  }

  const existedBefore = fs.existsSync(safePath);
  if (mode === "append") {
    fs.appendFileSync(safePath, content, "utf8");
  } else if (mode === "overwrite") {
    fs.writeFileSync(safePath, content, "utf8");
  } else {
    throw new Error(`Unsupported write mode: ${mode}`);
  }

  return {
    ok: true,
    path: safePath,
    mode,
    existed_before: existedBefore,
    size_chars: String(content).length
  };
}
