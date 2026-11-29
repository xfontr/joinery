import { BACKDROPS, GENRES, SCATTERED_GENRES } from "../constants";
import type { BackdropName } from "../types/BackdropName";
import type { Genre } from "../types/Genre";
import type { GenreName } from "../types/GenreName";
import type { Photo } from "../types/Photo";
import type { Project } from "../types/Project";
import type { ScatterItem } from "../types/Scatter";
import type { ScatteredGenreName } from "../types/ScatteredGenreName";

export const isGenre = (name: string): name is GenreName => GENRES.some((genre) => genre === name);

export const isBackdrop = (name: string): name is BackdropName =>
    BACKDROPS.some((backdrop) => backdrop === name);

export const isScattered = (name: GenreName): name is ScatteredGenreName =>
    SCATTERED_GENRES.some((genre) => genre === name);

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
