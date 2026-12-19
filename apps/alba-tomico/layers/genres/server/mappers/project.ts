import type { Album } from "@joinery/content";
import type { Project } from "#layers/genres/shared/types/Project";
import { toPhoto } from "./photo";

export const toProject = ({ slug, title, photos }: Album): Project => ({
    slug,
    title,
    photos: photos.map(toPhoto),
});
