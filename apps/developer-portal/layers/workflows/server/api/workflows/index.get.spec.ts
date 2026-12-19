import { describe, expect, it, vi } from "vitest";
import { assembleWorkflows } from "#layers/workflows/shared/workflows.ts";

const workflows = vi.hoisted(() => ({ loadWorkflows: vi.fn() }));
const h3 = vi.hoisted(() => ({ defineEventHandler: (handler: unknown) => handler }));

vi.mock("#layers/workflows/server/utils/workflows.ts", () => workflows);
vi.mock("h3", () => h3);

import handler from "./index.get.ts";

const TEMPLATE = {
    id: "site",
    title: "Website",
    stages: [{ id: "build", title: "Build" }],
    capabilities: [{ id: "page", stage: "build", title: "Page" }],
};

describe("workflows index route", () => {
    it("answers each project as its card, never its blocks or the parse problems", async () => {
        workflows.loadWorkflows.mockResolvedValue(
            assembleWorkflows(
                [{ file: "site.yaml", ok: true, value: TEMPLATE }],
                [
                    {
                        file: "blog.yaml",
                        ok: true,
                        value: { id: "blog", title: "Blog", template: "site", milestone: "Blog" },
                    },
                    { file: "broken.yaml", ok: false, error: "bad yaml" },
                ],
                {},
            ),
        );

        const index = await handler({} as never);

        expect(Object.keys(index).sort()).toEqual(["projects", "templates"]);
        expect(index.projects).toEqual([
            {
                id: "blog",
                title: "Blog",
                milestone: "Blog",
                templateTitle: "Website",
                percent: 0,
                done: 0,
                total: 1,
            },
        ]);
    });
});
