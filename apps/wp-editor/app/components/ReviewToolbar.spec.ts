import { mountSuspended } from "@nuxt/test-utils/runtime";
import type { VueWrapper } from "@vue/test-utils";
import { describe, expect, it } from "vitest";
import { defineComponent, h } from "vue";
import { UApp } from "#components";
import type { Item } from "#shared/types/Item.ts";
import type { ItemState } from "#shared/types/ItemState.ts";
import ReviewToolbar from "./ReviewToolbar.vue";

const APPLIED = { at: "2026-10-20T12:00:00Z", modifiedGmt: "2026-10-20T12:00:00" };

const item = (state: Partial<ItemState> = {}): Item => ({
    key: "posts-1",
    base: {
        title: "Uno",
        excerpt: "",
        content: "<p>a</p>",
        modifiedGmt: "2026-10-01T00:00:00",
        date: "2026-10-01T00:00:00",
        status: "publish",
        author: "Irene",
        image: null,
        link: "",
    },
    proposal: { content: "<p>b</p>" },
    state: { level: "seen", ...state },
});

// Its tooltips need the provider `UApp` gives the real page
const mount = async (
    state?: Partial<ItemState>,
    props: { dirty?: boolean; dryRun?: boolean } = {},
) => {
    const app = await mountSuspended(
        defineComponent(
            () => () =>
                h(UApp, () =>
                    h(ReviewToolbar, {
                        item: item(state),
                        busy: null,
                        dirty: false,
                        dryRun: false,
                        ...props,
                    }),
                ),
        ),
    );

    return app.findComponent(ReviewToolbar);
};

const button = (wrapper: VueWrapper, label: string) => {
    const found = wrapper.findAll("button").find((candidate) => candidate.text() === label);

    if (!found) throw new Error(`No "${label}" button`);

    return found;
};

const labels = (wrapper: VueWrapper) => wrapper.findAll("button").map((found) => found.text());

describe("ReviewToolbar", () => {
    it("asks to apply a pending article, and to confirm or reject it", async () => {
        const wrapper = await mount();

        for (const label of ["Apply", "Confirm", "Reject"])
            await button(wrapper, label).trigger("click");

        expect(wrapper.emitted("act")).toEqual([["apply"], ["confirm"], ["reject"]]);
    });

    it("asks to unconfirm a confirmed article rather than confirm it again", async () => {
        const wrapper = await mount({ level: "confirmed" });

        await button(wrapper, "Confirmed").trigger("click");

        expect(wrapper.emitted("act")).toEqual([["unconfirm"]]);
    });

    it("shuts every review action and Apply while an edit is unsaved, offering Save and Discard", async () => {
        const wrapper = await mount({}, { dirty: true });

        for (const label of ["Confirm", "Reject", "Apply"]) {
            expect(button(wrapper, label).attributes("disabled")).toBeDefined();
        }

        await button(wrapper, "Save edit").trigger("click");
        await button(wrapper, "Discard").trigger("click");

        expect(wrapper.emitted("save")).toHaveLength(1);
        expect(wrapper.emitted("discard")).toHaveLength(1);
    });

    it("refuses Apply on a drifted article and offers a re-pull instead", async () => {
        const wrapper = await mount({ drift: true });

        expect(button(wrapper, "Apply").attributes("disabled")).toBeDefined();

        await button(wrapper, "Re-pull").trigger("click");

        expect(wrapper.emitted("act")).toEqual([["repull"]]);
    });

    it("offers to undo a reject, and nothing to apply", async () => {
        const wrapper = await mount({ rejected: true });

        expect(button(wrapper, "Apply").attributes("disabled")).toBeDefined();

        await button(wrapper, "Undo reject").trigger("click");

        expect(wrapper.emitted("act")).toEqual([["unreject"]]);
    });

    it("offers Restore for an applied article only", async () => {
        const wrapper = await mount({ applied: APPLIED });

        await button(wrapper, "Restore").trigger("click");

        expect(wrapper.emitted("act")).toEqual([["restore"]]);
        expect(labels(await mount())).not.toContain("Restore");
    });

    it("checks instead of writing in dry-run mode", async () => {
        const wrapper = await mount({}, { dryRun: true });

        await button(wrapper, "Dry run").trigger("click");

        expect(labels(wrapper)).not.toContain("Apply");
        expect(wrapper.emitted("act")).toEqual([["dry-run"]]);
    });

    it("shuts Restore in dry-run mode, since it would write", async () => {
        const wrapper = await mount({ applied: APPLIED }, { dryRun: true });

        expect(button(wrapper, "Restore").attributes("disabled")).toBeDefined();
    });
});
