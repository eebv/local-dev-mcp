import { getProjectByName, getProjectStatus, runProjectScript, waitForProjectPort } from "../../utils/project-registry.js";

export async function projectStopTool({ project_name }) {
  const project = getProjectByName(project_name);
  if (!project) {
    throw new Error(`Unknown project: ${project_name}`);
  }

  const before = await getProjectStatus(project);
  if (!before.listening) {
    return {
      ok: true,
      project: project.name,
      action: "stop",
      already_stopped: true,
      status: before
    };
  }

  const stop = await runProjectScript(project, "stop", true);
  const deadline = Date.now() + 12000;
  let listening = true;
  while (Date.now() < deadline) {
    const current = await getProjectStatus(project);
    listening = current.listening;
    if (!listening) break;
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
  const after = await getProjectStatus(project);

  return {
    ok: !after.listening,
    project: project.name,
    action: "stop",
    exit_code: stop.code,
    stdout: stop.stdout,
    stderr: stop.stderr,
    status: after
  };
}
