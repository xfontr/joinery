import type { TestimonioSummary } from "#layers/catalog/shared/types/TestimonioSummary";
import type { IndexEntry } from "~/types/IndexEntry";

const collator = new Intl.Collator("es", { numeric: true });

// The unfiled group's key is "", which sorts last
const byVolume = ([first]: [string, unknown], [second]: [string, unknown]): number => {
    if (!first || !second) return Number(!first) - Number(!second);

    return collator.compare(first, second);
};

/** Files each testimonio under its first volume, volumes in name order and the unfiled last. */
export const groupByVolume = (
    testimonios: TestimonioSummary[],
    unfiled: string,
): [string, IndexEntry[]][] => {
    const groups = new Map<string, IndexEntry[]>();

    for (const { name, role, path, volumes } of testimonios) {
        const volume = volumes[0]?.name ?? "";
        const group = groups.get(volume) ?? [];

        group.push({ name, role, to: path });
        groups.set(volume, group);
    }

    return [...groups.entries()].sort(byVolume).map(([volume, list]) => [volume || unfiled, list]);
};
