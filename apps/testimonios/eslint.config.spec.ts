import { ESLint, type Linter } from "eslint";
import { beforeAll, describe, expect, it } from "vitest";
import config from "./eslint.config.ts";

const linter = new ESLint({
    cwd: import.meta.dirname,
    overrideConfigFile: true,
    overrideConfig: config as Linter.Config[],
});

const restrictions = async (
    classes: string,
    path = "app/components/Probe.vue",
): Promise<string[]> => {
    const [result] = await linter.lintText(`<template><p class="${classes}" /></template>\n`, {
        filePath: `${import.meta.dirname}/${path}`,
    });

    return (result?.messages ?? [])
        .filter(({ ruleId }) => ruleId === "better-tailwindcss/no-restricted-classes")
        .map(({ message }) => message);
};

// Loading the Tailwind entry CSS on the first lint can outrun vitest's 5 s default in CI
beforeAll(() => restrictions("bg-default"), 30_000);

describe("the design ban", () => {
    it.each([
        ["bg-crimson-600", "names a palette step"],
        ["hover:bg-red-500/50", "names a palette step"],
        ["!text-ink-900", "names a palette step"],
        ["bg-paper", "names a colour"],
        ["text-night-muted", "names a colour"],
        ["border-rule/50", "names a colour"],
        ["hover:text-crimson-glow!", "names a colour"],
        ["text-[#16130f]", "hard-codes a type value"],
        ["tracking-[0.1em]", "hard-codes a type value"],
        ["bg-[#f7f4ee]", "hard-codes a colour"],
        ["fill-[var(--color-crimson-600)]", "hard-codes a colour"],
        ["ring-(color:--color-warm)", "hard-codes a colour"],
        ["border-s-[white]", "hard-codes a colour"],
    ])(
        "rejects %s, so colour and type reach a component only through roles and tokens",
        async (classes, reason) => {
            expect(await restrictions(classes)).toEqual([expect.stringContaining(reason)]);
        },
    );

    it.each(["bg-default", "text-primary", "border-accented", "text-display", "border-[1.5px]"])(
        "lets %s through, since roles, type tokens and sizes are how styling is meant to arrive",
        async (classes) => {
            expect(await restrictions(classes)).toEqual([]);
        },
    );

    it("leaves the lab alone, since it is plain CSS that a production build strips", async () => {
        expect(await restrictions("bg-crimson-600", "app/pages/lab/a/index.vue")).toEqual([]);
    });
});
