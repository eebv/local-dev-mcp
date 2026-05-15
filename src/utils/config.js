import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, "..", "..");

function loadJson(relativePath) {
  const fullPath = path.join(projectRoot, relativePath);
  return JSON.parse(fs.readFileSync(fullPath, "utf8"));
}

function replacePathTokens(value) {
  if (typeof value === "string") {
    return value
      .replaceAll("__PROJECT_ROOT__", projectRoot)
      .replaceAll("__CONFIG_DIR__", path.join(projectRoot, "config"));
  }
  if (Array.isArray(value)) {
    return value.map((item) => replacePathTokens(item));
  }
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [key, replacePathTokens(item)])
    );
  }
  return value;
}

export function getProjectRoot() {
  return projectRoot;
}

export function loadRootsConfig() {
  return replacePathTokens(loadJson(path.join("config", "roots.json")));
}

export function loadProjectsConfig() {
  return replacePathTokens(loadJson(path.join("config", "projects.json")));
}
