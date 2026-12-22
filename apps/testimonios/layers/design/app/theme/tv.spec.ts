import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import tv from "./tv";

const css = readFileSync("layers/design/app/assets/main.css", "utf8");

const steps = (prefix: string) =>
    [...css.matchAll(new RegExp(`^\\s*--${prefix}-([a-z0-9-]+?):`, "gm"))]
        .map(([, name]) => name!)
        .filter((name) => !name.includes("--"));

const { text, tracking } = tv.twMergeConfig.extend.theme;

describe("twMergeConfig", () => {
    it.each([
        ["text", text],
        ["tracking", tracking],
    ])(
        "lists every --%s-* step, since one it misses is dropped beside a colour",
        (prefix, listed) => {
            expect(steps(prefix)).not.toEqual([]);
            expect(listed).toEqual(expect.arrayContaining(steps(prefix)));
        },
    );
});
