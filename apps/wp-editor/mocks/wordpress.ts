import { readFileSync, writeFileSync } from "node:fs";
import { http, HttpResponse } from "msw";
import type { WpPost } from "../server/adapters/wordpress.ts";

const TYPES = { posts: "post", pages: "page" } as Record<string, string>;

const find = (posts: WpPost[], type: unknown, id: unknown) =>
    posts.find((post) => post.type === TYPES[String(type)] && post.id === Number(id));

const notFound = () =>
    HttpResponse.json(
        { code: "rest_post_invalid_id", message: "Invalid post ID." },
        { status: 404 },
    );

// WordPress's `modified_gmt`: UTC, second resolution, no zone suffix.
const now = () => new Date().toISOString().slice(0, 19);

/** A WordPress REST API at `baseURL` whose posts and pages live in the JSON file at `postsFile`. */
export const wordpressHandlers = (baseURL: string, postsFile: string) => {
    const read = (): WpPost[] => JSON.parse(readFileSync(postsFile, "utf8")) as WpPost[];

    const save = (posts: WpPost[]) =>
        writeFileSync(postsFile, `${JSON.stringify(posts, null, 2)}\n`);

    const api = `${baseURL}/wp-json/wp/v2`;

    return [
        http.get(`${api}/:type`, ({ params, request }) => {
            const status = new URL(request.url).searchParams.get("status") ?? "publish";

            const posts = read().filter(
                (post) => post.type === TYPES[String(params.type)] && post.status === status,
            );

            return HttpResponse.json(posts, { headers: { "X-WP-TotalPages": "1" } });
        }),

        http.get(`${api}/:type/:id/revisions`, () => HttpResponse.json([])),

        http.get(`${api}/:type/:id`, ({ params }) => {
            const post = find(read(), params.type, params.id);

            return post ? HttpResponse.json(post) : notFound();
        }),

        http.put(`${api}/:type/:id`, async ({ params, request }) => {
            const posts = read();
            const post = find(posts, params.type, params.id);

            if (!post) return notFound();

            const body = (await request.json()) as Partial<
                Record<"content" | "title" | "excerpt", string>
            >;

            if (body.content !== undefined) post.content.raw = body.content;
            if (body.title !== undefined) post.title.raw = body.title;
            if (body.excerpt !== undefined) post.excerpt.raw = body.excerpt;
            post.modified_gmt = now();
            save(posts);

            return HttpResponse.json(post);
        }),

        http.post(`${api}/:type`, async ({ params, request }) => {
            const posts = read();
            const body = (await request.json()) as Record<string, string>;

            const post: WpPost = {
                id: Math.max(...posts.map(({ id }) => id)) + 1,
                type: TYPES[String(params.type)]!,
                status: body.status ?? "draft",
                date: now(),
                modified_gmt: now(),
                link: baseURL,
                title: { raw: body.title ?? "" },
                excerpt: { raw: body.excerpt ?? "" },
                content: { raw: body.content ?? "" },
            };

            save([...posts, post]);

            return HttpResponse.json(post, { status: 201 });
        }),

        http.delete(`${api}/:type/:id`, ({ params }) => {
            const posts = read();
            const post = find(posts, params.type, params.id);

            if (!post) return notFound();

            save(posts.filter((other) => other !== post));

            return HttpResponse.json({ deleted: true, previous: post });
        }),
    ];
};
