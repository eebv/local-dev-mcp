import { runCommand } from "../../utils/process.js";
import { assertReadablePath } from "../../utils/paths.js";

function parseRgJsonLines(stdout) {
  const rows = [];
  for (const line of stdout.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    let parsed;
    try {
      parsed = JSON.parse(trimmed);
    } catch {
      continue;
    }
    if (parsed.type !== "match") continue;
    rows.push({
      path: parsed.data.path.text,
      line_number: parsed.data.line_number,
      text: parsed.data.lines.text.trimEnd()
    });
  }
  return rows;
}

export async function searchFilesTool({ query, root_path, file_glob = "" }) {
  const safeRoot = assertReadablePath(root_path);
  const args = ["--json", "--line-number", "--smart-case"];
  if (file_glob) {
    args.push("-g", file_glob);
  }
  args.push(query, safeRoot);

  const result = await runCommand("rg", args, {
    cwd: safeRoot,
    timeoutMs: 15000
  });

  if (result.timeout) {
    throw new Error("rg search timed out");
  }

  const matches = parseRgJsonLines(result.stdout);
  return {
    ok: true,
    root_path: safeRoot,
    query,
    file_glob,
    count: matches.length,
    matches,
    exit_code: result.code
  };
}
