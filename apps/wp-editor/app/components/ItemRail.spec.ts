import { mountSuspended } from "@nuxt/test-utils/runtime";
import { describe, expect, it } from "vitest";
import { defineComponent, h } from "vue";
import { UApp } from "#components";
import type { Item } from "#shared/types/Item.ts";
import type { ItemKey } from "#shared/types/ItemKey.ts";
import type { ItemState } from "#shared/types/ItemState.ts";
import type { Proposal } from "#shared/types/Proposal.ts";
import type { ItemFilter } from "~/utils/itemStatus.ts";
import ItemRail from "./ItemRail.vue";

const item = (key: ItemKey, state: Partial<ItemState>, proposal: Proposal | null): Item => ({
    key,
    base: {
        title: `Title of ${key}`,
        excerpt: "",
        content: "<p>a</p>",
        modifiedGmt: "2026-10-01T00:00:00",
        date: "2026-10-01T00:00:00",
        status: "publish",
        author: "Irene",
        image: null,
        link: "",
    },
    proposal,
    state: { level: "unreviewed", ...state },
});

const ITEMS = [
    item("posts-1", { level: "confirmed" }, { content: "<p>b</p>" }),
    item("posts-2", {}, { content: "<p>b</p>", reviewRequested: "Rewrites the intro." }),
    item("posts-3", { rejected: true }, { content: "<p>b</p>" }),
    item("pages-4", {}, null),
];

// Its review flags sit in tooltips, which need the provider `UApp` gives the real page
const mount = async (filter: ItemFilter) => {
    const app = await mountSuspended(
        defineComponent(
            () => () => h(UApp, () => h(ItemRail, { items: ITEMS, selected: undefined, filter })),
        ),
    );

    return app.findComponent(ItemRail);
};

const shownKeys = async (filter: ItemFilter) =>
    (await mount(filter)).findAll("li").map((row) => row.attributes("data-key"));

describe("ItemRail", () => {
    it.each([
        ["all", ["posts-1", "posts-2", "posts-3", "pages-4"]],
        ["pending", ["posts-1", "posts-2"]],
        ["requested", ["posts-2"]],
        ["rejected", ["posts-3"]],
    ] satisfies [ItemFilter, ItemKey[]][])("lists only the %s articles", async (filter, keys) => {
        expect(await shownKeys(filter)).toEqual(keys);
    });

    it("counts the articles the chosen filter matches", async () => {
        const rail = await mount("pending");

        expect(rail.text()).toContain("pending (2)");
    });

    it("asks to open the article that was clicked", async () => {
        const rail = await mount("all");

        await rail.find('[data-key="posts-3"] button').trigger("click");

        expect(rail.emitted("select")).toEqual([["posts-3"]]);
    });

    it("flags only the article whose review was requested", async () => {
        const rail = await mount("all");

        const flagged = rail
            .findAll("li")
            .filter((row) => row.find('[aria-label="Review requested"]').exists())
            .map((row) => row.attributes("data-key"));

        expect(flagged).toEqual(["posts-2"]);
    });
});
