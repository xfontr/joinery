import { mountSuspended } from "@nuxt/test-utils/runtime";
import type { VueWrapper } from "@vue/test-utils";
import { describe, expect, it, vi } from "vitest";
import PageHeader from "./PageHeader.vue";

const trail = (wrapper: VueWrapper) =>
    wrapper
        .findAll(
            "nav[aria-label='pageHeader.breadcrumb'] a, nav[aria-label='pageHeader.breadcrumb'] span:not([aria-hidden])",
        )
        .map((crumb) => crumb.text());

describe("PageHeader", () => {
    it("traces the page back through its app to the portal, ending on the crumbs given", async () => {
        const wrapper = await mountSuspended(PageHeader, {
            props: { title: "Decision", crumbs: [{ label: "0009" }] },
            route: "/decisions/0009-comment-discipline",
        });

        const crumbs = trail(wrapper);
        expect(crumbs[0]).toBe("pageHeader.wordmark");
        expect(crumbs).toHaveLength(3);
        expect(crumbs.at(-1)).toBe("0009");
    });

    it("draws no breadcrumb on a page with nothing above it but the portal", async () => {
        const wrapper = await mountSuspended(PageHeader, {
            props: { title: "Home" },
            route: "/",
        });

        expect(wrapper.find("nav[aria-label='pageHeader.breadcrumb']").exists()).toBe(false);
    });

    it("lets a page replace the title and add actions", async () => {
        const wrapper = await mountSuspended(PageHeader, {
            props: { title: "Plain" },
            slots: { title: () => "Custom title", actions: () => "Action placeholder" },
        });

        expect(wrapper.find("h1").exists()).toBe(false);
        expect(wrapper.text()).toContain("Custom title");
        expect(wrapper.text()).toContain("Action placeholder");
    });

    it("names the browser tab after the page, not just the portal", async () => {
        await mountSuspended(PageHeader, { props: { title: "Decisions" } });

        await vi.waitFor(() => expect(document.title).toContain("Decisions"));
    });
});
