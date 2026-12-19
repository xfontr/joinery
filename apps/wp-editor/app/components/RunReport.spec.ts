import { mountSuspended } from "@nuxt/test-utils/runtime";
import { describe, expect, it } from "vitest";
import type { RunReport as Report } from "#shared/types/RunReport.ts";
import RunReport from "./RunReport.vue";

const REPORT = {
    kind: "apply",
    at: "2026-10-20T12:00:00Z",
    ok: ["posts-1", "posts-2"],
    refused: [{ key: "posts-3", reason: "Changed in WordPress since pull, re-pull." }],
    failed: [{ key: "posts-4", reason: "WordPress answered 500." }],
    warnings: [],
} satisfies Report;

const mount = (report: Partial<Report> = {}) =>
    mountSuspended(RunReport, { props: { report: { ...REPORT, ...report } } });

describe("RunReport", () => {
    it("counts each outcome under the run's own word for success", async () => {
        const text = (await mount({ kind: "dry-run" })).text();

        expect(text).toContain("Would apply 2");
        expect(text).toContain("Refused 1");
        expect(text).toContain("Failed 1");
        expect(text).toContain("Warnings 0");
    });

    it("gives each refused or failed article its reason", async () => {
        const rows = (await mount()).findAll("li").map((row) => row.text());

        expect(rows).toContain("posts-3Changed in WordPress since pull, re-pull.");
        expect(rows).toContain("posts-4WordPress answered 500.");
    });

    it("says why a stopped run stopped and which articles a rerun retries", async () => {
        const text = (await mount({ kind: "restore", stopped: "Three failures in a row." })).text();

        expect(text).toContain("Three failures in a row.");
        expect(text).toContain("only applied articles are retried");
    });

    it("asks to open an article named in the report", async () => {
        const wrapper = await mount();
        const link = wrapper.findAll("button").find((button) => button.text() === "posts-3");

        await link!.trigger("click");

        expect(wrapper.emitted("select")).toEqual([["posts-3"]]);
    });
});
