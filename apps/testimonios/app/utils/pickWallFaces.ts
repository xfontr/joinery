import type { TestimonioSummary } from "#layers/catalog/shared/types/TestimonioSummary";

/**
 * Up to `count` testimonios with a portrait: those in `chosen` first, in its order, then the rest
 * earliest volume first.
 */
export const pickWallFaces = <T extends TestimonioSummary>(
    testimonios: T[],
    chosen: readonly string[],
    count: number,
): T[] => {
    const rank = featuredRank(chosen);
    const portrayed = testimonios.filter(({ portrait }) => portrait);

    const first = portrayed
        .flatMap((testimonio) => {
            const place = rank(testimonio.path);

            return place === undefined ? [] : [{ testimonio, place }];
        })
        .sort((a, b) => a.place - b.place)
        .map(({ testimonio }) => testimonio);

    const picked = new Set(first);
    const rest = sortByVolume(portrayed.filter((testimonio) => !picked.has(testimonio)));

    return [...first, ...rest].slice(0, count);
};
