import type { ProjectCard } from "./types/ProjectCard.ts";
import type { ProjectView } from "./types/ProjectView.ts";

/** What a project's card on the Workflows page and the Overview says. */
export const projectCard = ({ project, template, progress }: ProjectView): ProjectCard => ({
    id: project.id,
    title: project.title,
    templateTitle: template.title,
    percent: progress.percent,
    done: progress.done,
    total: progress.total,
});

/** The projects with blocks still to finish. */
export const activeProjects = (projects: ProjectView[]): ProjectView[] =>
    projects.filter(({ progress }) => progress.percent < 100);
