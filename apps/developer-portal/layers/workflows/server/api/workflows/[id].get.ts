import { createError, defineEventHandler, getRouterParam } from "h3";
import type { ProjectView } from "#layers/workflows/shared/workflows.ts";
import { loadWorkflows } from "#layers/workflows/server/utils/workflows.ts";

/** One project with its blocks, or a 404. */
export default defineEventHandler(async (event): Promise<ProjectView> => {
    const id = getRouterParam(event, "id");
    const { projects } = await loadWorkflows();
    const view = projects.find(({ project }) => project.id === id);

    if (!view) throw createError({ statusCode: 404, statusMessage: `No workflow project ${id}` });

    return view;
});
