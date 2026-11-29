import type { Genre } from "../../../shared/types/Genre";
import type { ScatteredGenreName } from "../../../shared/types/ScatteredGenreName";
import { toGenre } from "../../mappers/genre";

const SEEDS = { editorial: 1, "still-life": 2 } as const satisfies Record<
    ScatteredGenreName,
    number
>;

export default defineEventHandler(async (event): Promise<Genre> => {
    const name = getRouterParam(event, "genre") ?? "";

    if (!isGenre(name)) throw createError({ status: 404 });

    const genre = toGenre(name, await useContent(event).getGallery(name));

    if (!isScattered(genre.name)) return genre;

    const photos = scatterItems(genre).map(({ photo }) => photo);

    return { ...genre, scatter: scatterStyles(photos, SEEDS[genre.name]) };
});
