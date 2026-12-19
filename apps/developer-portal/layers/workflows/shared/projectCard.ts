import type { ProjectCard } from "./types/ProjectCard.ts";
import type { ProjectView } from "./types/ProjectView.ts";
import type { WorkflowIndex } from "./types/WorkflowIndex.ts";
import type { Workflows } from "./types/Workflows.ts";

/** What a project's card on the Workflows page and the Overview says. */
export const projectCard = ({ project, template, progress }: ProjectView): ProjectCard => ({
    id: project.id,
    title: project.title,
    milestone: project.milestone,
    templateTitle: template.title,
    percent: progress.percent,
    done: progress.done,
    total: progress.total,
});

const unfinished = (percent: number): boolean => percent < 100;

/** The projects with blocks still to finish. */
export const activeProjects = (projects: ProjectView[]): ProjectView[] =>
    projects.filter(({ progress }) => unfinished(progress.percent));

/** The cards of projects with blocks still to finish. */
export const activeCards = (cards: ProjectCard[]): ProjectCard[] =>
    cards.filter(({ percent }) => unfinished(percent));

/** Every project as its card, with the templates: what `/api/workflows` answers. */
export const workflowIndex = ({ projects, templates }: Workflows): WorkflowIndex => ({
    projects: projects.map(projectCard),
    templates,
});
