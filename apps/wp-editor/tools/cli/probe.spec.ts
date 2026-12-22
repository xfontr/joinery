import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { WordPress, WpPost } from "../../server/adapters/wordpress.ts";
import { probe } from "./probe.ts";

const post = (id: number, content: string): WpPost => ({
    id,
    type: "post",
    status: "publish",
    date: "2026-01-01T00:00:00",
    modified_gmt: "2026-01-01T00:00:00",
    link: "",
    title: { raw: `Post ${id}` },
    excerpt: { raw: "" },
    content: { raw: content },
});

/** A site that strips `<style>` like one without `unfiltered_html`, and ticks `modified_gmt` on save. */
const fakeWordPress = ({ failUpdate = false } = {}) => {
    const posts = [
        post(1, "<!-- wp:paragraph --><p>a</p><!-- /wp:paragraph -->"),
        post(2, "<p>b</p>"),
        post(3, "c"),
    ];

    let tick = 0;
    const find = (id: number) => posts.find((candidate) => candidate.id === id)!;

    const save = (target: WpPost, content: string) => {
        target.content.raw = content.replace(/<style>.*?<\/style>/g, "");
        target.modified_gmt = `2026-01-01T00:00:0${++tick}`;

        return Promise.resolve(structuredClone(target));
    };

    return {
        posts,
        wp: {
            list: () => Promise.resolve(structuredClone(posts)),
            revisions: () => Promise.resolve([{}, {}]),
            get: (_type: string, id: number) => Promise.resolve(structuredClone(find(id))),
            create: (_type: string, { content }: { content: string }) => {
                const draft = post(100, "");

                posts.push(draft);

                return save(draft, content);
            },
            update: (_type: string, id: number, { content }: { content: string }) =>
                failUpdate
                    ? Promise.reject(new Error("WordPress answered 500"))
                    : save(find(id), content),
            remove: (_type: string, id: number) => {
                posts.splice(posts.indexOf(find(id)), 1);

                return Promise.resolve({});
            },
        } as unknown as WordPress,
    };
};

beforeEach(() => {
    vi.useFakeTimers();
});

afterEach(() => {
    vi.useRealTimers();
});

const run = async (wp: WordPress) => {
    const lines: string[] = [];
    const done = probe(wp, (line) => lines.push(line.trim()));

    await vi.runAllTimersAsync();
    await done;

    return lines;
};

describe("probe", () => {
    it("reports the markup of each post, revisions, what a draft keeps, and that saves move modified_gmt", async () => {
        const lines = await run(fakeWordPress().wp);

        expect(lines).toEqual(
            expect.arrayContaining([
                "posts-1: block",
                "posts-2: classic, with <p>",
                "posts-3: classic, no <p> (needs autop)",
                "posts-1: 2 revisions",
                "class kept: true",
                "<style> kept (unfiltered_html): false",
                "modified_gmt moves on PUT: true",
                "draft posts-100 deleted",
            ]),
        );
    });

    it("deletes its draft even when a step fails partway", async () => {
        const fake = fakeWordPress({ failUpdate: true });
        const lines: string[] = [];
        const done = probe(fake.wp, (line) => lines.push(line)).catch((error: unknown) => error);

        await vi.runAllTimersAsync();

        expect(await done).toEqual(new Error("WordPress answered 500"));
        expect(fake.posts.map(({ id }) => id)).toEqual([1, 2, 3]);
    });
});
