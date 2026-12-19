import type { Album } from "@joinery/content";
import type { Project } from "#layers/genres/shared/types/Project";
import { toPhotos } from "./photo";

export const toProject = ({ slug, title, photos }: Album): Project => ({
    slug,
    title,
    photos: toPhotos(photos),
});
