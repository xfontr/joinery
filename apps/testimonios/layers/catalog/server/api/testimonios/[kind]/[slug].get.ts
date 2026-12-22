import type { Testimonio } from "#layers/catalog/shared/types/Testimonio";
import type { TestimonioBook } from "#layers/catalog/shared/types/TestimonioBook";
import type { TestimonioLink } from "#layers/catalog/shared/types/TestimonioLink";
import type { TestimonioSummary } from "#layers/catalog/shared/types/TestimonioSummary";
import { TESTIMONIO_KINDS, VOLUME_PAGES } from "#layers/catalog/shared/constants";
import { toTestimonio } from "#layers/catalog/server/mappers/testimonio";
import {
    byName,
    getTestimonioIndex,
    getVolumeLibros,
} from "#layers/catalog/server/services/catalogIndex";
import { readTestimonioKind } from "#layers/catalog/server/utils/testimonioKind";
import type { H3Event } from "h3";

// Each of some 5,800 pages carries them in its payload, so a few rather than the whole volume
const PEERS = 24;

const toLink = (summary?: TestimonioLink): TestimonioLink | undefined =>
    summary && { name: summary.name, path: summary.path };

const readBook = async (
    event: H3Event,
    testimonio: TestimonioSummary,
): Promise<TestimonioBook | undefined> => {
    const paths = new Set(testimonio.volumes.flatMap(({ path }) => path ?? []));
    const libro = (await getVolumeLibros(event)).find(({ path }) => paths.has(path));

    if (!libro) return undefined;

    const terms = new Set(VOLUME_PAGES[libro.slug]);
    const inside = (
        await Promise.all(TESTIMONIO_KINDS.map((kind) => getTestimonioIndex(event, kind)))
    )
        .flat()
        .filter(({ volumes }) => volumes.some(({ slug }) => terms.has(slug)))
        .sort(byName);
    const at = Math.max(
        0,
        inside.findIndex(({ path }) => path === testimonio.path),
    );
    const start = Math.max(0, Math.min(at - PEERS / 2, inside.length - PEERS - 1));

    return {
        title: libro.title,
        path: libro.path,
        cover: libro.cover,
        peers: inside
            .slice(start, start + PEERS + 1)
            .filter(({ path }) => path !== testimonio.path)
            .slice(0, PEERS)
            .map(({ name, role, path }) => ({ name, role, path })),
    };
};

export default defineEventHandler(async (event): Promise<Testimonio> => {
    const kind = readTestimonioKind(event);
    const slug = getRouterParam(event, "slug", { decode: true }) ?? "";

    const [entry, index] = await Promise.all([
        useContent(event).getEntry(kind, slug),
        getTestimonioIndex(event, kind),
    ]);
    const testimonio = toTestimonio(entry, kind);
    const at = index.findIndex((summary) => summary.slug === entry.slug);
    const book = await readBook(event, testimonio);

    return at === -1
        ? { ...testimonio, book }
        : { ...testimonio, book, previous: toLink(index[at - 1]), next: toLink(index[at + 1]) };
});

defineRouteMeta({
    openAPI: {
        tags: ["Catalog"],
        summary:
            "Read one interview or prologue, its text or its PDF, its neighbours A to Z and its volume",
        responses: {
            200: { description: "OK" },
            404: { description: "No such kind, or WordPress has nothing under that slug" },
        },
    },
});
