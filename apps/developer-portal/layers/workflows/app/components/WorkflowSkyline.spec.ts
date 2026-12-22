import { mountSuspended } from "@nuxt/test-utils/runtime";
import { beforeEach, describe, expect, it } from "vitest";
import { projectView, readProject, readTemplate } from "#layers/workflows/shared/workflows.ts";
import WorkflowSkyline from "./WorkflowSkyline.vue";

const MESSAGES = {
    workflowSkyline: {
        label: "{title}, {state}",
        title: "{title} · {state}",
    },
    workflows: {
        capabilityState: {
            "can-file": "Can file now",
        },
    },
};

const { template } = readTemplate({
    id: "t",
    title: "T",
    stages: [
        { id: "build", title: "Build" },
        { id: "launch", title: "Launch" },
    ],
    capabilities: [
        { id: "kit", stage: "build", title: "Kit" },
        { id: "cutover", stage: "launch", title: "Cutover" },
    ],
});

const { project } = readProject({ id: "p", title: "P", template: "t", milestone: "P" });
const { stages } = projectView(project, template, null);

beforeEach(() => {
    useNuxtApp().$i18n.mergeLocaleMessage("en", MESSAGES);
});

describe("WorkflowSkyline", () => {
    it("picks a block from its square and opens that block's stage", async () => {
        const wrapper = await mountSuspended(WorkflowSkyline, {
            props: { stages, selected: "build", highlight: null },
        });

        await wrapper.find("[aria-label^='Cutover']").trigger("click");

        expect(wrapper.emitted("select-stage")).toEqual([["launch"]]);
        expect(wrapper.emitted("select")).toEqual([["cutover"]]);
    });

    it("gives every stage a column, so a short template fills the width", async () => {
        const wrapper = await mountSuspended(WorkflowSkyline, {
            props: { stages, selected: null, highlight: null },
        });

        expect(wrapper.find("ol").attributes("style")).toContain("repeat(2,");
    });

    it("rings the selected block's square so it can be found among the rest", async () => {
        const wrapper = await mountSuspended(WorkflowSkyline, {
            props: { stages, selected: "build", highlight: "kit" },
        });

        expect(wrapper.find("[aria-label^='Kit']").attributes("aria-pressed")).toBe("true");
        expect(wrapper.find("[aria-label^='Cutover']").attributes("aria-pressed")).toBe("false");
    });
});
