import type { Gallery } from "@joinery/content";
import type { Genre } from "#layers/genres/shared/types/Genre";
import type { GenreName } from "#layers/genres/shared/types/GenreName";
import { toPhotos } from "./photo";
import { toProject } from "./project";

export const toGenre = (name: GenreName, { photos, albums }: Gallery): Genre => ({
    name,
    photos: toPhotos(photos),
    projects: albums.map(toProject),
});
