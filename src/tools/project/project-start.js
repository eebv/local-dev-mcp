import { getProjectByName, getProjectStatus, runProjectScript, waitForProjectPort } from "../../utils/project-registry.js";

export async function projectStartTool({ project_name }) {
  const project = getProjectByName(project_name);
  if (!project) {
    throw new Error(`Unknown project: ${project_name}`);
  }

  const before = await getProjectStatus(project);
  if (before.listening) {
    return {
      ok: true,
      project: project.name,
      action: "start",
      already_running: true,
      status: before
    };
  }

  const launch = await runProjectScript(project, "start", false);
  const ready = await waitForProjectPort(project, 12000);
  const after = await getProjectStatus(project);

  return {
    ok: ready,
    project: project.name,
    action: "start",
    pid: launch.pid,
    ready,
    status: after
  };
}
