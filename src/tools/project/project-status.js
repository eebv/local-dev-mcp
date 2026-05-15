import { getProjectByName, getProjectStatus } from "../../utils/project-registry.js";

export async function projectStatusTool({ project_name }) {
  const project = getProjectByName(project_name);
  if (!project) {
    throw new Error(`Unknown project: ${project_name}`);
  }
  return getProjectStatus(project);
}
