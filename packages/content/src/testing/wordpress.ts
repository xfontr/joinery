import { escapeText } from "entities";
import { http, HttpResponse, type HttpHandler } from "msw";
import { API_PATH, TAXONOMIES } from "#core/adapters/providers/wordpress/WordpressApi";
import type {
    WordpressEntry,
    WordpressTerm,
    WordpressUser,
    WordpressYoast,
} from "#core/adapters/providers/wordpress/WordpressApi";
import type { Author, Entry, EntryResource, SEO, Term, TermResource } from "#core/domain/content";

export type WordpressContent = Partial<
    Record<EntryResource, Entry[]> & Record<TermResource, Term[]>
>;

const inTerms = (item: WordpressEntry | WordpressTerm, query: URLSearchParams): boolean => {
    if (!("_embedded" in item)) return true;

    const termIds = new Set(item._embedded?.["wp:term"]?.flat().map(({ id }) => String(id)));

    return Object.values(TAXONOMIES).every(
        (resource) => !resource || !query.has(resource) || termIds.has(query.get(resource) ?? ""),
    );
};

// WordPress matches every word of the search, case-insensitively, against the title, excerpt or body
const inSearch = (item: WordpressEntry | WordpressTerm, query: URLSearchParams): boolean => {
    const words = query.get("search")?.toLowerCase().split(/\s+/).filter(Boolean) ?? [];

    if (!words.length || !("_embedded" in item)) return true;

    const text = [item.title, item.excerpt, item.content]
        .map((field) => field?.rendered.toLowerCase() ?? "")
        .join(" ");

    return words.every((word) => text.includes(word));
};

const toYoast = (seo?: SEO): WordpressYoast | undefined =>
    seo && {
        title: seo.title,
        description: seo.description,
        robots: { index: seo.noindex ? "noindex" : "index" },
    };

const toWordpressTerm = (term: Term): WordpressTerm => {
    const taxonomy =
        Object.keys(TAXONOMIES).find((name) => TAXONOMIES[name] === term.resource) ?? term.resource;

    return {
        id: Number(term.id),
        name: escapeText(term.name),
        slug: term.slug,
        taxonomy,
        description: term.description && escapeText(term.description),
        yoast_head_json: toYoast(term.seo),
    };
};

const toWordpressUser = (author: Author): WordpressUser => ({
    id: Number(author.id),
    name: escapeText(author.name),
    slug: author.slug,
    description: author.bio && escapeText(author.bio),
    simple_local_avatar: author.avatar
        ? { media_id: Number(author.avatar.id), full: author.avatar.url }
        : false,
});

const toWordpressEntry = (entry: Entry): WordpressEntry => ({
    id: Number(entry.id),
    slug: entry.slug,
    title: { rendered: escapeText(entry.title) },
    content: { rendered: entry.body.value },
    excerpt: entry.excerpt && { rendered: entry.excerpt.value },
    date_gmt: entry.publishedAt?.replace(/Z$/, ""),
    modified_gmt: entry.updatedAt?.replace(/Z$/, ""),
    yoast_head_json: toYoast(entry.seo),
    acf: entry.fields ?? [],
    _embedded: {
        "wp:featuredmedia": entry.image
            ? [
                  {
                      id: Number(entry.image.id),
                      source_url: entry.image.url,
                      alt_text: entry.image.alt,
                      media_details: { width: entry.image.width, height: entry.image.height },
                  },
              ]
            : [],
        "wp:term": [entry.terms.map(toWordpressTerm)],
        author: entry.authors.map(toWordpressUser),
    },
});

const toWordpress = (
    resource: keyof WordpressContent,
    content: WordpressContent,
): (WordpressEntry | WordpressTerm)[] | undefined =>
    (content[resource] as (Entry | Term)[] | undefined)?.map((item) =>
        "body" in item ? toWordpressEntry(item) : toWordpressTerm(item),
    );

const decodeSlug = (slug: string): string => {
    try {
        return decodeURIComponent(slug).toLowerCase();
    } catch {
        return slug.toLowerCase();
    }
};

// WordPress stores a non-ASCII slug percent-encoded and encodes the `slug` it's asked for to match
const sameSlug = (stored: string, asked: string): boolean =>
    decodeSlug(stored) === decodeSlug(asked);

/** MSW handlers that serve domain entries and terms the way WordPress's REST API would. */
export const wordpressHandlers = (baseURL: string, content: WordpressContent): HttpHandler[] => [
    http.get(`${baseURL}${API_PATH}/:resource`, ({ params, request }) => {
        const items = toWordpress(params.resource as keyof WordpressContent, content);

        if (!items) return HttpResponse.json({ code: "rest_no_route" }, { status: 404 });

        const query = new URL(request.url).searchParams;

        // WordPress splits the slug filter on commas and whitespace and lowercases each part
        const slugs = query
            .get("slug")
            ?.toLowerCase()
            .split(/[\s,]+/);

        const page = Number(query.get("page") ?? 1);
        const perPage = Number(query.get("per_page") ?? 10);

        const matches = items.filter(
            (item) =>
                (!slugs || slugs.some((slug) => sameSlug(item.slug, slug))) &&
                inTerms(item, query) &&
                inSearch(item, query),
        );

        const totalPages = Math.max(1, Math.ceil(matches.length / perPage));

        // WordPress refuses a page past the end rather than answering an empty one
        if (page > totalPages) {
            return HttpResponse.json({ code: "rest_post_invalid_page_number" }, { status: 400 });
        }

        return HttpResponse.json(matches.slice((page - 1) * perPage, page * perPage), {
            headers: {
                "x-wp-total": String(matches.length),
                "x-wp-totalpages": String(totalPages),
            },
        });
    }),
];
