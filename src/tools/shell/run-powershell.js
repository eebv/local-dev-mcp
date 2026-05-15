import { runCommand, resolvePowerShellExe } from "../../utils/process.js";

const blockedPatterns = [
  /\bRemove-Item\b/i,
  /\bdel\b/i,
  /\brmdir\b/i,
  /\bFormat-Volume\b/i,
  /\bRestart-Computer\b/i,
  /\bStop-Computer\b/i,
  /\bshutdown\b/i,
  /\bSet-ItemProperty\b/i,
  /\breg\s+add\b/i,
  /\btaskkill\b/i,
  /\bStop-Process\b/i
];

export async function runPowerShellTool({ command, cwd = process.cwd(), timeout_ms = 15000 }) {
  for (const pattern of blockedPatterns) {
    if (pattern.test(command)) {
      throw new Error(`Blocked potentially destructive PowerShell command: ${pattern}`);
    }
  }

  const exe = resolvePowerShellExe();
  const result = await runCommand(exe, ["-NoProfile", "-Command", command], {
    cwd,
    timeoutMs: timeout_ms
  });

  return {
    ok: !result.timeout && (result.code === 0 || result.code === 1),
    cwd,
    command,
    exit_code: result.code,
    timeout: result.timeout,
    stdout: result.stdout,
    stderr: result.stderr
  };
}
