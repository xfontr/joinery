import { BACKDROPS, GENRES, SCATTERED_GENRES } from "#layers/genres/shared/constants";
import type { BackdropName } from "#layers/genres/shared/types/BackdropName";
import type { Genre } from "#layers/genres/shared/types/Genre";
import type { GenreName } from "#layers/genres/shared/types/GenreName";
import type { Photo } from "#layers/genres/shared/types/Photo";
import type { Project } from "#layers/genres/shared/types/Project";
import type { ScatterItem } from "#layers/genres/shared/types/Scatter";
import type { ScatteredGenreName } from "#layers/genres/shared/types/ScatteredGenreName";

export const isGenre = (name: string): name is GenreName =>
    (GENRES as readonly string[]).includes(name);

export const isBackdrop = (name: string): name is BackdropName =>
    (BACKDROPS as readonly string[]).includes(name);

export const isScattered = (name: GenreName): name is ScatteredGenreName =>
    (SCATTERED_GENRES as readonly GenreName[]).includes(name);

export const projectCover = (project: Project): Photo | undefined =>
    project.photos.find(({ featured }) => featured);

/** A genre's projects as their linked covers, or its photos when it has no projects. */
export const scatterItems = ({ name, photos, projects }: Genre): ScatterItem[] => {
    if (!projects.length) return photos.map((photo) => ({ photo }));

    return projects.flatMap((project) => {
        const photo = projectCover(project);

        return photo ? [{ photo, to: `/${name}/${project.slug}`, title: project.title }] : [];
    });
};
