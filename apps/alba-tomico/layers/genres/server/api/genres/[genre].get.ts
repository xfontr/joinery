import type { ScatteredGenreName } from "../../../shared/types/ScatteredGenreName";
import { mockGenre } from "../../adapters/mock";

const SEEDS = { editorial: 1, "still-life": 2 } as const satisfies Record<
    ScatteredGenreName,
    number
>;

export default defineEventHandler((event) => {
    const genre = mockGenre(getRouterParam(event, "genre") ?? "");

    if (!genre) throw createError({ status: 404 });
    if (!isScattered(genre.name)) return genre;

    const photos = scatterItems(genre).map(({ photo }) => photo);

    return { ...genre, scatter: scatterStyles(photos, SEEDS[genre.name]) };
});
