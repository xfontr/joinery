import type { ProjectCard } from "./ProjectCard.ts";
import type { Template } from "./Template.ts";

/** What the Workflows index, the Overview and the new-project wizard read: no project's blocks. */
export interface WorkflowIndex {
    projects: ProjectCard[];
    templates: Template[];
}
