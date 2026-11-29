import type { Photo } from "#shared/types/Photo";
import type { Project } from "#shared/types/Project";
import type { ScatterItem } from "#shared/types/Scatter";
import type { ScatteredViewName, View, ViewName } from "#shared/types/View";

const SCATTERED_VIEWS: ViewName[] = ["editorial", "still-life"] satisfies ScatteredViewName[];

export const isScattered = (name: ViewName): name is ScatteredViewName =>
    SCATTERED_VIEWS.includes(name);

export const projectCover = (project: Project): Photo | undefined =>
    project.photos.find(({ featured }) => featured);

/** A view's projects as their linked covers, or its photos when it has no projects. */
export const scatterItems = ({ name, photos, projects }: View): ScatterItem[] => {
    if (!projects.length) return photos.map((photo) => ({ photo }));

    return projects.flatMap((project) => {
        const photo = projectCover(project);

        return photo ? [{ photo, to: `/${name}/${project.slug}`, title: project.title }] : [];
    });
};
