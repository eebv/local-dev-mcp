import fs from "node:fs";
import path from "node:path";
import { loadRootsConfig } from "./config.js";

export function normalizeWindowsPath(inputPath) {
  return path.resolve(String(inputPath));
}

export function isPathWithinRoot(candidatePath, rootPath) {
  const normalizedCandidate = normalizeWindowsPath(candidatePath);
  const normalizedRoot = normalizeWindowsPath(rootPath);
  const relative = path.relative(normalizedRoot, normalizedCandidate);
  return relative === "" || (!relative.startsWith("..") && !path.isAbsolute(relative));
}

export function assertReadablePath(candidatePath) {
  const { allowed_roots: allowedRoots } = loadRootsConfig();
  const normalizedCandidate = normalizeWindowsPath(candidatePath);
  const allowed = allowedRoots.some((root) => isPathWithinRoot(normalizedCandidate, root));
  if (!allowed) {
    throw new Error(`Path is outside allowed roots: ${normalizedCandidate}`);
  }
  if (!fs.existsSync(normalizedCandidate)) {
    throw new Error(`Path does not exist: ${normalizedCandidate}`);
  }
  return normalizedCandidate;
}

export function assertWritablePath(candidatePath, { mustExist = false } = {}) {
  const { allowed_write_roots: allowedWriteRoots = [] } = loadRootsConfig();
  const normalizedCandidate = normalizeWindowsPath(candidatePath);
  const allowed = allowedWriteRoots.some((root) => isPathWithinRoot(normalizedCandidate, root));
  if (!allowed) {
    throw new Error(`Path is outside allowed write roots: ${normalizedCandidate}`);
  }
  if (mustExist && !fs.existsSync(normalizedCandidate)) {
    throw new Error(`Writable path does not exist: ${normalizedCandidate}`);
  }
  return normalizedCandidate;
}
