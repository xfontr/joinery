import { beforeEach, describe, expect, it, vi } from "vitest";

const workflows = vi.hoisted(() => ({ loadWorkflows: vi.fn() }));

const h3 = vi.hoisted(() => ({
    defineEventHandler: (handler: unknown) => handler,
    getRouterParam: (event: { id: string }) => event.id,
    createError: (input: { statusCode: number }) => Object.assign(new Error(), input),
}));

vi.mock("#layers/workflows/server/utils/workflows.ts", () => workflows);
vi.mock("h3", () => h3);

import handler from "./[id].get.ts";

const BLOG = { project: { id: "blog" }, capabilities: [] };

beforeEach(() => {
    workflows.loadWorkflows.mockResolvedValue({ projects: [{ project: { id: "shop" } }, BLOG] });
});

describe("workflow project route", () => {
    it("answers the one project the path names, with its blocks", async () => {
        await expect(handler({ id: "blog" } as never)).resolves.toBe(BLOG);
    });

    it("answers 404 for an id no project has", async () => {
        await expect(handler({ id: "gone" } as never)).rejects.toMatchObject({ statusCode: 404 });
    });
});
