import type { ProjectView } from "./ProjectView.ts";
import type { Template } from "./Template.ts";
import type { WorkflowProblem } from "./WorkflowProblem.ts";

export interface Workflows {
    templates: Template[];
    projects: ProjectView[];
    problems: WorkflowProblem[];
}
