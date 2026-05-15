import test from "node:test";
import assert from "node:assert/strict";
import { getProjectByName } from "../src/utils/project-registry.js";
import { projectStatusTool } from "../src/tools/project/project-status.js";

test("project registry contains example-local-project", () => {
  const project = getProjectByName("example-local-project");
  assert.ok(project);
  assert.equal(project.status.port, 3003);
});

test("project_status returns port status shape", async () => {
  const result = await projectStatusTool({ project_name: "example-local-project" });
  assert.equal(result.ok, true);
  assert.equal(result.status_type, "port");
});
