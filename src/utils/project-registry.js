import fs from "node:fs";
import path from "node:path";
import net from "node:net";
import { loadProjectsConfig } from "./config.js";
import { normalizeWindowsPath } from "./paths.js";
import { runCommand } from "./process.js";

export function getProjectByName(name) {
  const config = loadProjectsConfig();
  return config.projects.find((item) => item.name === name) ?? null;
}

export function getProjectScriptPath(project, phase) {
  const script = project?.[phase];
  if (!script || !script.file) {
    throw new Error(`Project ${project?.name ?? "unknown"} does not define ${phase} script`);
  }
  const fullPath = normalizeWindowsPath(path.join(project.cwd, script.file));
  if (!fs.existsSync(fullPath)) {
    throw new Error(`Script not found: ${fullPath}`);
  }
  return fullPath;
}

export function checkPortListening(port, timeoutMs = 1200) {
  return new Promise((resolve) => {
    const socket = new net.Socket();
    let done = false;

    const finish = (value) => {
      if (done) return;
      done = true;
      socket.destroy();
      resolve(value);
    };

    socket.setTimeout(timeoutMs);
    socket.once("connect", () => finish(true));
    socket.once("timeout", () => finish(false));
    socket.once("error", () => finish(false));
    socket.connect(port, "127.0.0.1");
  });
}

export async function getProjectStatus(project) {
  const rule = project.status;
  if (!rule) {
    return { ok: false, reason: "missing status rule" };
  }
  if (rule.type === "port") {
    const listening = await checkPortListening(rule.port);
    return {
      ok: true,
      project: project.name,
      status_type: "port",
      port: rule.port,
      listening
    };
  }
  return { ok: false, reason: `unsupported status rule type: ${rule.type}` };
}

export async function runProjectScript(project, phase, waitForExit = true) {
  const scriptPath = getProjectScriptPath(project, phase);
  return runCommand(
    "cmd.exe",
    ["/c", scriptPath],
    {
      cwd: project.cwd,
      detached: !waitForExit,
      waitForExit,
      timeoutMs: waitForExit ? 20000 : 2000
    }
  );
}

export async function waitForProjectPort(project, timeoutMs = 12000) {
  const rule = project.status;
  if (!rule || rule.type !== "port") {
    return false;
  }
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    const listening = await checkPortListening(rule.port, 800);
    if (listening) return true;
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
  return false;
}
