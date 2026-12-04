import { describe, expect, it, vi } from "vitest";

const app = vi.hoisted(() => ({ useHead: vi.fn() }));

vi.mock("#app", () => ({
    useHead: app.useHead,
    useNuxtApp: () => ({
        $i18n: { t: (key: string, values: object) => `t(${key}, ${JSON.stringify(values)})` },
    }),
}));

const { useErrorHead } = await import("./useErrorHead");

const headFor = (status: () => number) => {
    app.useHead.mockClear();
    useErrorHead(status);

    return app.useHead.mock.calls[0] as [
        { title: () => string; meta: object[] },
        { tagPriority: string },
    ];
};

describe("useErrorHead", () => {
    it("keeps error pages out of search results", () => {
        expect(headFor(() => 404)[0].meta).toContainEqual({ name: "robots", content: "noindex" });
    });

    it("titles the page with the status it shows now, not the one it first rendered", () => {
        let status = 404;
        const [{ title }] = headFor(() => status);

        status = 503;

        expect(title()).toBe('t(error.head, {"status":503})');
    });

    it("outranks the layout's site title, which would otherwise win by rendering later", () => {
        expect(headFor(() => 404)[1]).toEqual({ tagPriority: "high" });
    });
});
