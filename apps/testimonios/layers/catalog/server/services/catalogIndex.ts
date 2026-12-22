import { MAX_PER_PAGE, type Entry, type EntryResource } from "@joinery/content";
import type { H3Event } from "h3";
import type { Libro } from "#layers/catalog/shared/types/Libro";
import type { TestimonioKind } from "#layers/catalog/shared/types/TestimonioKind";
import type { TestimonioSummary } from "#layers/catalog/shared/types/TestimonioSummary";
import { TESTIMONIO_KINDS, VOLUMES, type VolumeSlug } from "#layers/catalog/shared/constants";
import { toLibro, toVolumeLibro } from "#layers/catalog/server/mappers/libro";
import { toTestimonioSummary } from "#layers/catalog/server/mappers/testimonio";
import { readAllPages } from "#layers/catalog/server/utils/readAllPages";

const { cache } = useRuntimeConfig().catalog;

const collator = new Intl.Collator("es", { sensitivity: "base" });

export const byName = (a: TestimonioSummary, b: TestimonioSummary): number =>
    collator.compare(a.name, b.name);

/** Every entry of a type, read a page at a time at the content module's ceiling. */
export const readAllEntries = (event: H3Event, resource: EntryResource): Promise<Entry[]> => {
    const content = useContent(event);

    return readAllPages((page) => content.listEntries(resource, { page, perPage: MAX_PER_PAGE }));
};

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

// Each of its ~5,800 testimonio pages lists some of a volume's protagonists, so each volume is filtered once
const readVolumeProtagonists = defineCachedFunction(
    async (event: H3Event, slug: VolumeSlug): Promise<TestimonioSummary[]> => {
        const terms = new Set<string>(VOLUMES[slug].terms);

        const indexes = await Promise.all(
            TESTIMONIO_KINDS.map((kind) => getTestimonioIndex(event, kind)),
        );

        return indexes
            .flat()
            .filter(({ volumes }) => volumes.some((volume) => terms.has(volume.slug)))
            .sort(byName);
    },
    {
        name: "volume-protagonists",
        group: "catalog",
        ...cache,
        getKey: (_event: H3Event, slug: VolumeSlug) => slug,
    },
);

/** A volume's interviews and prologues, A to Z. */
export const getVolumeProtagonists = (
    event: H3Event,
    slug: VolumeSlug,
): Promise<TestimonioSummary[]> => readVolumeProtagonists(event, slug);

// Every testimonio page shows its volume's title and cover, so the volume pages are read once
const readVolumeLibros = defineCachedFunction(
    async (event: H3Event): Promise<Libro[]> => {
        const bySlug = new Map(
            (await readAllEntries(event, "pages")).map((page) => [page.slug, page]),
        );

        return Object.keys(VOLUMES)
            .map((slug) => bySlug.get(slug))
            .filter((page) => page !== undefined)
            .map((page) => toVolumeLibro(page, []));
    },
    { name: "volume-libros", group: "catalog", ...cache, getKey: () => "all" },
);

/** The volumes in `VOLUMES` order, without their protagonists. */
export const getVolumeLibros = (event: H3Event): Promise<Libro[]> => readVolumeLibros(event);

// Every book page's related titles read the whole list
const readObraLibros = defineCachedFunction(
    async (event: H3Event): Promise<Libro[]> => (await readAllEntries(event, "obra")).map(toLibro),
    { name: "obra-libros", group: "catalog", ...cache, getKey: () => "all" },
);

/** Every book published as an `obra`. */
export const getObraLibros = (event: H3Event): Promise<Libro[]> => readObraLibros(event);
