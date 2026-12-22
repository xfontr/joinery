import { ofetch } from "ofetch";
import type { BaseMeta } from "../../shared/types/BaseMeta.ts";
import type { PostType } from "../../shared/types/PostType.ts";
import type { Proposal } from "../../shared/types/Proposal.ts";
import type { Snapshot } from "../../shared/types/Snapshot.ts";
import pLimit from "p-limit";
import { Refusal, requireEnv } from "../../shared/refusal.ts";

export interface WordPressCredentials {
    baseURL: string;
    username: string;
    applicationPassword: string;
}

/** The three `NUXT_WORDPRESS_*` values, refused when any is empty; the app and the CLI both read them. */
export const credentialsFrom = (env: Partial<WordPressCredentials>): WordPressCredentials => ({
    baseURL: requireEnv("NUXT_WORDPRESS_BASE_URL", env.baseURL),
    username: requireEnv("NUXT_WORDPRESS_USERNAME", env.username),
    applicationPassword: requireEnv("NUXT_WORDPRESS_APPLICATION_PASSWORD", env.applicationPassword),
});

const LOOPBACK = new Set(["localhost", "127.0.0.1", "[::1]"]);

/** The site root without a trailing slash or `/wp-json`, refused over plain `http` off this machine. */
const siteRoot = (baseURL: string): string => {
    const url = new URL(baseURL);

    if (url.protocol !== "https:" && !LOOPBACK.has(url.hostname)) {
        throw new Refusal(
            `${url.origin} isn't https, so the Application Password would go out in clear text`,
        );
    }

    let path = url.pathname;
    while (path.endsWith("/")) path = path.slice(0, -1);
    if (path.endsWith("/wp-json")) path = path.slice(0, -"/wp-json".length);

    return `${url.origin}${path}`;
};

/** The `?context=edit` shape, trimmed to what the editor reads. */
export interface WpPost {
    id: number;
    type: string;
    status: string;
    date: string;
    modified_gmt: string;
    link: string;
    title: { raw: string };
    excerpt: { raw: string };
    content: { raw: string };
    _embedded?: {
        author?: { name?: string }[];
        "wp:featuredmedia"?: {
            source_url?: string;
            media_details?: { sizes?: { thumbnail?: { source_url?: string } } };
        }[];
    };
}

export const toSnapshot = (post: WpPost): Snapshot & BaseMeta => {
    const media = post._embedded?.["wp:featuredmedia"]?.[0];

    return {
        title: post.title.raw,
        excerpt: post.excerpt.raw,
        content: post.content.raw,
        modifiedGmt: post.modified_gmt,
        date: post.date,
        status: post.status,
        link: post.link,
        author: post._embedded?.author?.[0]?.name ?? "",
        image: media?.media_details?.sizes?.thumbnail?.source_url ?? media?.source_url ?? null,
    };
};

const PAGE_SIZE = 100;
const TIMEOUT_MS = 30_000;

// A shared host rate-limits a burst, so pages are read a few at a time
const pageSlot = pLimit(5);

export const createWordPress = ({
    baseURL,
    username,
    applicationPassword,
}: WordPressCredentials) => {
    const credentials = Buffer.from(`${username}:${applicationPassword}`).toString("base64");

    const api = ofetch.create({
        baseURL: `${siteRoot(baseURL)}/wp-json/wp/v2`,
        headers: { Authorization: `Basic ${credentials}` },
        timeout: TIMEOUT_MS,
    });

    const edit = { context: "edit", _embed: "author,wp:featuredmedia" };

    return {
        /** Every item of `type` in `status`, following WordPress's `X-WP-TotalPages`. */
        list: async (type: PostType, status = "publish"): Promise<WpPost[]> => {
            const fetchPage = (page: number) =>
                api.raw<WpPost[]>(`/${type}`, {
                    query: { ...edit, status, per_page: PAGE_SIZE, page },
                });

            const first = await fetchPage(1);
            const pages = Number(first.headers.get("x-wp-totalpages") ?? 1);

            const rest = await Promise.all(
                Array.from({ length: Math.max(pages - 1, 0) }, (_, index) =>
                    pageSlot(() => fetchPage(index + 2)),
                ),
            );

            return [first, ...rest].flatMap((response) => response._data ?? []);
        },

        get: (type: PostType, id: number) => api<WpPost>(`/${type}/${id}`, { query: edit }),

        update: (type: PostType, id: number, { content, title, excerpt }: Proposal) =>
            api<WpPost>(`/${type}/${id}`, {
                method: "PUT",
                query: { context: "edit" },
                body: { content, title, excerpt },
            }),

        create: (type: PostType, body: Record<string, string>) =>
            api<WpPost>(`/${type}`, { method: "POST", query: { context: "edit" }, body }),

        remove: (type: PostType, id: number) =>
            api(`/${type}/${id}`, { method: "DELETE", query: { force: true } }),

        revisions: (type: PostType, id: number) => api<unknown[]>(`/${type}/${id}/revisions`),
    };
};

export type WordPress = ReturnType<typeof createWordPress>;
