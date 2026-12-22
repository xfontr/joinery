import type { TestimonioSummary } from "#layers/catalog/shared/types/TestimonioSummary";

// WordPress hands some slugs back percent-encoded, so a pasted path and the catalog's may differ
const samePath = (path: string): string => decodeURIComponent(path).toLowerCase();

/**
 * Up to `count` testimonios with a portrait: those in `chosen` first, in its order, then the rest
 * earliest volume first.
 */
export const pickWallFaces = <T extends TestimonioSummary>(
    testimonios: T[],
    chosen: readonly string[],
    count: number,
): T[] => {
    const portrayed = testimonios.filter(({ portrait }) => portrait);
    const byPath = new Map(portrayed.map((testimonio) => [samePath(testimonio.path), testimonio]));
    const first = new Set(chosen.flatMap((path) => byPath.get(samePath(path)) ?? []));
    const rest = sortByVolume(portrayed.filter((testimonio) => !first.has(testimonio)));

    return [...first, ...rest].slice(0, count);
};
