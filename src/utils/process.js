import { spawn } from "node:child_process";

export function resolvePowerShellExe() {
  return process.env.ComSpec?.includes("cmd.exe")
    ? "pwsh"
    : "pwsh";
}

export function runCommand(command, args = [], options = {}) {
  const {
    cwd = process.cwd(),
    timeoutMs = 15000,
    detached = false,
    windowsHide = true,
    env = process.env,
    waitForExit = true
  } = options;

  return new Promise((resolve, reject) => {
    const child = spawn(command, args, {
      cwd,
      env,
      detached,
      windowsHide,
      shell: false
    });

    let stdout = "";
    let stderr = "";
    let settled = false;
    let timeoutHandle = null;

    if (child.stdout) {
      child.stdout.on("data", (chunk) => {
        stdout += chunk.toString();
      });
    }
    if (child.stderr) {
      child.stderr.on("data", (chunk) => {
        stderr += chunk.toString();
      });
    }

    const finish = (result) => {
      if (settled) return;
      settled = true;
      if (timeoutHandle) clearTimeout(timeoutHandle);
      resolve(result);
    };

    child.on("error", reject);

    if (!waitForExit) {
      if (detached) {
        child.unref();
      }
      finish({
        pid: child.pid,
        detached,
        stdout: "",
        stderr: "",
        code: null,
        timeout: false
      });
      return;
    }

    timeoutHandle = setTimeout(() => {
      try {
        child.kill();
      } catch {
        // ignore
      }
      finish({
        pid: child.pid,
        stdout,
        stderr,
        code: null,
        timeout: true
      });
    }, timeoutMs);

    child.on("close", (code) => {
      finish({
        pid: child.pid,
        stdout,
        stderr,
        code,
        timeout: false
      });
    });
  });
}
