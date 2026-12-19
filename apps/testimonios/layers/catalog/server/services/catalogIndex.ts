import { MAX_PER_PAGE, type Entry, type EntryResource } from "@joinery/content";
import type { H3Event } from "h3";
import type { TestimonioKind } from "#layers/catalog/shared/types/TestimonioKind";
import type { TestimonioSummary } from "#layers/catalog/shared/types/TestimonioSummary";
import { toTestimonioSummary } from "#layers/catalog/server/mappers/testimonio";
import { readAllPages } from "#layers/catalog/server/utils/readAllPages";

const { cache } = useRuntimeConfig().catalog;

export const byName = (a: TestimonioSummary, b: TestimonioSummary): number =>
    a.name.localeCompare(b.name, "es", { sensitivity: "base" });

/** Every entry of a type, read a page at a time at the content module's ceiling. */
export const readAllEntries = (event: H3Event, resource: EntryResource): Promise<Entry[]> => {
    const content = useContent(event);

    return readAllPages((page) => content.listEntries(resource, { page, perPage: MAX_PER_PAGE }));
};

/** The newest entries of a type, in WordPress's default order of newest first. */
export const readNewestEntries = async (
    event: H3Event,
    resource: EntryResource,
    count: number,
): Promise<Entry[]> => (await useContent(event).listEntries(resource, { perPage: count })).items;

// One cached index per kind, since the A–Z index and every page's prev/next read the same ~5,800 entries
const readTestimonioIndex = defineCachedFunction(
    async (event: H3Event, kind: TestimonioKind): Promise<TestimonioSummary[]> =>
        (await readAllEntries(event, kind))
            .map((entry) => toTestimonioSummary(entry, kind))
            .sort(byName),
    {
        name: "testimonio-index",
        group: "catalog",
        ...cache,
        getKey: (_event: H3Event, kind: TestimonioKind) => kind,
    },
);

export const getTestimonioIndex = (
    event: H3Event,
    kind: TestimonioKind,
): Promise<TestimonioSummary[]> => readTestimonioIndex(event, kind);
