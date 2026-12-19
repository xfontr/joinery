import type { Genre } from "#layers/genres/shared/types/Genre";
import type { ScatteredGenreName } from "#layers/genres/shared/types/ScatteredGenreName";
import { toGenre } from "#layers/genres/server/mappers/genre";

const SEEDS = { editorial: 1, "still-life": 2 } as const satisfies Record<
    ScatteredGenreName,
    number
>;

// Five 600-step simulations a call, so a genre's styles are kept until its photos change
const settled = new Map<ScatteredGenreName, { key: string; styles: Genre["scatter"] }>();

export default defineEventHandler(async (event): Promise<Genre> => {
    const name = getRouterParam(event, "genre") ?? "";

    if (!isGenre(name)) throw createError({ status: 404 });

    const genre = toGenre(name, await useContent(event).getGallery(name));

    if (!isScattered(genre.name)) return genre;

    const photos = scatterItems(genre).map(({ photo }) => photo);
    const key = photos.map(({ src, width, height }) => `${src}@${width}x${height}`).join(",");
    const kept = settled.get(genre.name);

    if (kept?.key === key) return { ...genre, scatter: kept.styles };

    const styles = scatterStyles(photos, SEEDS[genre.name]);
    settled.set(genre.name, { key, styles });

    return { ...genre, scatter: styles };
});
