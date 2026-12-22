import { VOLUMES } from "#layers/catalog/shared/constants";
import type { TestimonioSummary } from "#layers/catalog/shared/types/TestimonioSummary";

const ORDER = Object.keys(VOLUMES).map((slug) => `/${slug}/`);

const rank = ({ volumes }: TestimonioSummary): number => {
    const ranks = volumes
        .map(({ path }) => (path ? ORDER.indexOf(path) : -1))
        .filter((index) => index >= 0);

    return ranks.length ? Math.min(...ranks) : ORDER.length;
};

/** Earliest volume first, in `VOLUMES` order, keeping the list's order within a volume. */
export const sortByVolume = <T extends TestimonioSummary>(testimonios: T[]): T[] =>
    testimonios.toSorted((first, second) => rank(first) - rank(second));
