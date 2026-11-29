import { describe, expect, it, vi } from "vitest";
import { stubNitro } from "@joinery/configs/vitest/utils/nitro";
import type { View } from "#shared/types/View";
import { isScattered, scatterItems } from "../../../shared/utils/scatterItems";
import { mockView } from "../../utils/mockViews";
import { scatterStyles } from "../../utils/scatterLayout";

const route = vi.hoisted(() => ({ view: "" }));

// Server and shared utils reach the handler only as Nitro auto-imports
stubNitro();
vi.stubGlobal("getRouterParam", () => route.view);
vi.stubGlobal("mockView", mockView);
vi.stubGlobal("isScattered", isScattered);
vi.stubGlobal("scatterItems", scatterItems);
vi.stubGlobal("scatterStyles", scatterStyles);

const handler = (await import("./[view].get")).default as unknown as (event: unknown) => View;

const get = (view: string): View => {
    route.view = view;

    return handler({});
};

describe("GET /api/views/:view", () => {
    it("answers a view that doesn't exist with a 404", () => {
        expect(() => get("blog")).toThrow(expect.objectContaining({ statusCode: 404 }));
    });

    it("sends editorial with one laid-out box per project cover, so the browser runs no physics", () => {
        const view = get("editorial");

        expect(view.scatter?.boxes).toHaveLength(scatterItems(view).length);
        expect(view.scatter?.boxes.length).toBeGreaterThan(0);
    });

    it("leaves work on the grid, with no scatter to lay out", () => {
        expect(get("work").scatter).toBeUndefined();
    });
});
