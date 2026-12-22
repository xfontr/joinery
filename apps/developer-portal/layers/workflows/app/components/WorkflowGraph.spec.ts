import { mountSuspended } from "@nuxt/test-utils/runtime";
import { flushPromises, type VueWrapper } from "@vue/test-utils";
import { nextTick } from "vue";
import { beforeEach, describe, expect, it } from "vitest";
import { projectView, readProject, readTemplate } from "#layers/workflows/shared/workflows.ts";
import WorkflowGraph from "./WorkflowGraph.vue";

const MESSAGES = {
    workflowGraph: {
        exitFull: "Exit",
        fit: "Fit the selected path",
        full: "Full screen",
        node: "{title}, {state}",
        relation: {
            needed: "needed",
        },
        zoomIn: "Zoom in",
        zoomOut: "Zoom out",
    },
    workflows: {
        capabilityState: {
            "can-file": "Can file now",
            waits: "Waits on a decision",
        },
    },
};

const { template } = readTemplate({
    id: "t",
    title: "T",
    stages: [{ id: "build", title: "Build" }],
    capabilities: [
        { id: "kit", stage: "build", title: "Kit" },
        { id: "page", stage: "build", title: "Page", dependsOn: ["kit"] },
        { id: "search", stage: "build", title: "Search" },
        { id: "comments", stage: "build", title: "Comments", optional: true, default: false },
    ],
});

const { project } = readProject({ id: "p", title: "P", template: "t", milestone: "P" });
const view = projectView(project, template, null);

const mount = (selected: string | null) =>
    mountSuspended(WorkflowGraph, {
        props: { capabilities: view.capabilities, stages: view.stages, selected },
        global: { stubs: { UIcon: true } },
    });

const node = (wrapper: VueWrapper, title: string) =>
    wrapper.find(`button[aria-label^='${title},']`);

beforeEach(() => {
    useNuxtApp().$i18n.mergeLocaleMessage("en", MESSAGES);
});

describe("WorkflowGraph", () => {
    it("shows every block but greys out the ones off the selected path", async () => {
        const wrapper = await mount("page");

        expect(node(wrapper, "Kit").text()).toContain("needed");
        const block = (title: string) => node(wrapper, title).element.parentElement!;
        expect(block("Kit").classList).not.toContain("opacity-25");
        expect(block("Search").classList).toContain("opacity-25");
    });

    it("asks to clear the selection on a click on an empty spot or Escape, not on a block", async () => {
        const wrapper = await mount("page");

        await node(wrapper, "Search").trigger("click");
        expect(wrapper.emitted("clear")).toBeUndefined();

        await wrapper.find("svg").trigger("click");
        await wrapper.find(".touch-none").trigger("keydown", { key: "Escape" });
        expect(wrapper.emitted("clear")).toHaveLength(2);
    });

    it("leaves a switched-off block off the map instead of greying it", async () => {
        const wrapper = await mount(null);

        expect(node(wrapper, "Comments").exists()).toBe(false);
    });

    it("selects a block on a plain click but not at the end of a drag across it", async () => {
        const wrapper = await mount(null);
        const search = node(wrapper, "Search");
        const viewport = wrapper.find(".touch-none");

        await search.trigger("click");
        expect(wrapper.emitted("select")).toEqual([["search"]]);

        await viewport.trigger("pointerdown", {
            button: 0,
            clientX: 10,
            clientY: 10,
            pointerId: 1,
        });
        await viewport.trigger("pointermove", { clientX: 60, clientY: 40, pointerId: 1 });
        await search.trigger("click");
        await viewport.trigger("pointerup", { pointerId: 1 });

        expect(wrapper.emitted("select")).toEqual([["search"]]);
    });

    it("keeps the block pane beside the map at full screen, where it would otherwise hide", async () => {
        const wrapper = await mountSuspended(WorkflowGraph, {
            props: { capabilities: view.capabilities, stages: view.stages, selected: "page" },
            slots: { aside: () => "Page details" },
            global: { stubs: { UIcon: true } },
        });

        expect(document.body.textContent).not.toContain("Page details");
        await wrapper.find("button[aria-label='Full screen']").trigger("click");
        expect(document.body.querySelector("aside")?.textContent).toContain("Page details");

        wrapper.unmount();
    });

    it("keeps the keyboard inside the full-screen map and hands it back on the way out", async () => {
        const outside = document.createElement("button");
        document.body.append(outside);

        const wrapper = await mountSuspended(WorkflowGraph, {
            props: { capabilities: view.capabilities, stages: view.stages, selected: null },
            global: { stubs: { UIcon: true } },
            attachTo: document.body,
        });

        await wrapper.find("button[aria-label='Full screen']").trigger("click");
        await flushPromises();
        const dialog = document.body.querySelector("[role='dialog']")!;
        expect(dialog.contains(document.activeElement)).toBe(true);

        outside.focus();
        expect(dialog.contains(document.activeElement)).toBe(true);

        document.body.querySelector<HTMLElement>("button[aria-label='Exit']")!.click();
        await flushPromises();
        expect(document.activeElement?.getAttribute("aria-label")).toBe("Full screen");

        outside.focus();
        expect(document.activeElement).toBe(outside);

        wrapper.unmount();
        outside.remove();
    });

    it("zooms on a pinch or ctrl-wheel and lets a plain wheel scroll the page", async () => {
        const wrapper = await mount(null);
        const viewport = wrapper.find(".touch-none");

        const layer = () =>
            wrapper.find("button[aria-pressed]").element.parentElement?.parentElement?.style
                .transform;

        const plain = new WheelEvent("wheel", { deltaY: -100, cancelable: true });
        viewport.element.dispatchEvent(plain);
        const before = layer();

        const pinch = new WheelEvent("wheel", { deltaY: -100, cancelable: true });
        // happy-dom's WheelEvent drops modifier keys from its init dictionary.
        Object.defineProperty(pinch, "ctrlKey", { value: true });
        viewport.element.dispatchEvent(pinch);
        await nextTick();

        expect(plain.defaultPrevented).toBe(false);
        expect(pinch.defaultPrevented).toBe(true);
        expect(layer()).not.toBe(before);
    });
});
