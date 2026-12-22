import { setupServer } from "msw/node";
import { ofetch } from "ofetch";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { OfetchHttpClient } from "#core/adapters/clients/OfetchHttpClient";
import type { Entry, EntryResource, Term, TermResource } from "#core/domain/content";
import { NotFoundError, PageNotFoundError } from "#core/domain/errors";
import createProvider from "#core/registry";
import { fakeEntry } from "./factories";
import { wordpressHandlers } from "./wordpress";

const BASE_URL = "https://cms.test/blog";

const CIVIL: Term = {
    id: "9",
    resource: "categories",
    slug: "civil",
    name: "Civil",
    description: "Contracts and family",
    seo: { title: "Civil", noindex: true },
};

const PRECEDENT: Term = { id: "12", resource: "tags", slug: "precedent", name: "Precedent" };

const POSTS: Entry[] = ["1", "2", "3"].map((id) => ({
    id,
    slug: `post-${id}`,
    title: `Post ${id}`,
    excerpt: { format: "html", value: `<p>Summary ${id}</p>` },
    body: { format: "html", value: `<p>Body ${id}</p>` },
    wordCount: 2,
    publishedAt: "2026-02-01T09:00:00Z",
    updatedAt: "2026-02-02T09:00:00Z",
    image: { id: "40", url: "https://cms.test/cover.jpg", alt: "Cover", width: 1200, height: 630 },
    terms: [CIVIL, PRECEDENT],
    authors: [
        {
            id: "5",
            slug: "irene",
            name: "Irene Valdés",
            bio: "Civil lawyer",
            avatar: { id: "41", url: "https://cms.test/irene.jpg", alt: "Irene Valdés" },
        },
    ],
    seo: { title: `Post ${id} | Blog`, description: `About post ${id}`, noindex: false },
}));

const BARE_PAGE: Entry = {
    id: "7",
    slug: "about",
    title: "About",
    body: { format: "html", value: "<p>About us</p>" },
    wordCount: 2,
    terms: [],
    authors: [],
};

const GENERATED = fakeEntry({ slug: "generated" });

const SITE_URL = "https://site.test";

const ESCAPED: Entry = fakeEntry({
    slug: "jornada",
    title: "Ley 1/2026 & <Reglamento>",
    terms: [{ ...CIVIL, name: "Civil & Mercantil", description: "Contratos & <obligaciones>" }],
});

const ENCODED: Entry = fakeEntry({ slug: "il%c2%b7lustre" });

const server = setupServer(
    ...wordpressHandlers(BASE_URL, {
        posts: [...POSTS, GENERATED],
        pages: [BARE_PAGE],
        categories: [CIVIL],
    }),
    ...wordpressHandlers(SITE_URL, { posts: [ESCAPED, ENCODED] }),
);

const provider = (baseURL = BASE_URL) =>
    createProvider(
        { name: "wordpress", baseURL },
        new OfetchHttpClient(ofetch.create({ baseURL })),
    );

beforeAll(() => server.listen({ onUnhandledFrame: "error" }));
afterAll(() => server.close());

describe("the fake WordPress", () => {
    it.each([BASE_URL, `${BASE_URL}/`])(
        "is reached under the path of a subdirectory install at %s",
        async (baseURL) => {
            await expect((await provider(baseURL)).getEntry("pages", "about")).resolves.toEqual(
                BARE_PAGE,
            );
        },
    );

    it("round-trips every entry field through the provider unchanged", async () => {
        const page = await (await provider()).listEntries("posts", { page: 2, perPage: 2 });

        expect(page).toEqual({
            items: [POSTS[2], GENERATED],
            page: 2,
            perPage: 2,
            total: 4,
            totalPages: 2,
        });
    });

    it("round-trips what the factories build, so an app's e2e data is always servable", async () => {
        await expect((await provider()).getEntry("posts", "generated")).resolves.toEqual(GENERATED);
    });

    it("leaves out what an entry doesn't have instead of inventing it", async () => {
        await expect((await provider()).getEntry("pages", "about")).resolves.toEqual(BARE_PAGE);
    });

    it("round-trips a title and a term name WordPress would escape", async () => {
        const site = await createProvider(
            { name: "wordpress", baseURL: SITE_URL },
            new OfetchHttpClient(ofetch.create({ baseURL: SITE_URL })),
        );

        await expect(site.getEntry("posts", "jornada")).resolves.toEqual(ESCAPED);
    });

    it("serves terms under the taxonomy the provider maps back to their resource", async () => {
        const { items } = await (await provider()).listTerms("categories");

        expect(items).toEqual([CIVIL]);
    });

    it("finds an entry by slug, and misses with the provider's own NotFoundError", async () => {
        const wordpress = await provider();

        await expect(wordpress.getEntry("posts", "post-2")).resolves.toEqual(POSTS[1]);
        await expect(wordpress.getEntry("posts", "missing")).rejects.toBeInstanceOf(NotFoundError);
    });

    it.each(["il·lustre", "il%c2%b7lustre"])(
        "finds a non-ASCII slug WordPress stores encoded, asked as %s",
        async (slug) => {
            await expect((await provider(SITE_URL)).getEntry("posts", slug)).resolves.toEqual(
                ENCODED,
            );
        },
    );

    it("filters entries by term, so a category listing doesn't serve every post", async () => {
        const { items } = await (
            await provider()
        ).listEntries("posts", { term: { resource: "categories", id: CIVIL.id } });

        expect(items).toEqual(POSTS);
    });

    it("searches every word across title, excerpt and body, so a search never serves every post", async () => {
        const wordpress = await provider();

        await expect(
            wordpress.listEntries("posts", { search: "SUMMARY 2" }),
        ).resolves.toMatchObject({
            items: [POSTS[1]],
            total: 1,
        });
        await expect(
            wordpress.listEntries("posts", { search: "body 3 post" }),
        ).resolves.toMatchObject({
            items: [POSTS[2]],
        });
        await expect(
            wordpress.listEntries("posts", { search: "summary absent" }),
        ).resolves.toMatchObject({
            items: [],
            total: 0,
        });
    });

    it("refuses a page past the end the way WordPress does, which the provider reads as a 404", async () => {
        const failure = (await provider()).listEntries("posts", { page: 9 });

        await expect(failure).rejects.toBeInstanceOf(PageNotFoundError);
        await expect(failure).rejects.toMatchObject({ statusCode: 404 });
    });

    it("serves a site's own entry type and taxonomy, so an app with custom types can fake them", async () => {
        const volume: Term = {
            id: "30",
            resource: "volumen" as TermResource,
            slug: "i",
            name: "I",
        };

        const interview = fakeEntry({ slug: "entrevista-1", terms: [volume] });
        const baseURL = "https://custom.test";
        server.use(
            ...wordpressHandlers(baseURL, { entrevista: [interview], volumen: [volume] } as never),
        );
        const custom = await provider(baseURL);

        await expect(
            custom.getEntry("entrevista" as EntryResource, "entrevista-1"),
        ).resolves.toEqual(interview);
        await expect(custom.listTerms("volumen" as TermResource)).resolves.toMatchObject({
            items: [volume],
        });
    });

    it("answers a resource it was given no content for with a 404", async () => {
        await expect((await provider()).listTerms("tags")).rejects.toMatchObject({
            upstreamStatus: 404,
        });
    });
});
