import { describe, expect, it } from "vitest";
import { boundDocumentation, documentationPaths, isPublicSurface } from "./context.ts";

describe("isPublicSurface", () => {
    it.each([
        "packages/content/src/index.ts",
        "apps/huella-legal/server/api/newsletter.post.ts",
        "apps/huella-legal/nuxt.config.ts",
        "packages/forms/package.json",
        "infrastructure/scripts/src/map/main.ts",
        ".github/workflows/ci.yml",
        "nx.json",
    ])("sends %s to review", (file) => {
        expect(isPublicSurface(file)).toBe(true);
    });

    it.each([
        "packages/content/src/index.spec.ts",
        "packages/content/src/Card.stories.ts",
        "packages/content/src/__fixtures__/entry.ts",
        "pnpm-lock.yaml",
        "docs/FEATURES.md",
        "apps/huella-legal/e2e/smoke.spec.ts",
        "docs/guides/change-lifecycle.md",
    ])("keeps %s out of review", (file) => {
        expect(isPublicSurface(file)).toBe(false);
    });
});

describe("documentationPaths", () => {
    const existing = new Set([
        "CLAUDE.md",
        "README.md",
        "packages/content/README.md",
        "packages/content/src/nuxt/README.md",
        "infrastructure/scripts/CLAUDE.md",
        "infrastructure/scripts/README.md",
    ]);

    const exists = (path: string): boolean => existing.has(path);

    it("reads the README nearest the change, not every one in the project", () => {
        const paths = documentationPaths(["packages/content/src/nuxt/runtime/route.ts"], exists);

        expect(paths).toContain("packages/content/src/nuxt/README.md");
        expect(paths).not.toContain("packages/content/README.md");
    });

    it("falls back to the project README when no folder above the change has one", () => {
        expect(documentationPaths(["packages/content/src/index.ts"], exists)).toContain(
            "packages/content/README.md",
        );
    });

    it("reads every CLAUDE.md between the change and the root", () => {
        expect(documentationPaths(["infrastructure/scripts/src/map/main.ts"], exists)).toEqual(
            expect.arrayContaining(["CLAUDE.md", "infrastructure/scripts/CLAUDE.md"]),
        );
    });

    it("reads the root README only when root behaviour changed", () => {
        expect(documentationPaths(["packages/content/src/index.ts"], exists)).not.toContain(
            "README.md",
        );
        expect(documentationPaths([".github/workflows/ci.yml"], exists)).toContain("README.md");
    });

    it("drops a doc that does not exist rather than reading a missing file", () => {
        expect(documentationPaths(["nx.json"], () => false)).toEqual([]);
    });
});

describe("boundDocumentation", () => {
    it("keeps every document whole when they fit", () => {
        const { text, truncated } = boundDocumentation([{ path: "a.md", content: "alpha" }], 1000);

        expect(truncated).toBe(0);
        expect(text).toContain("alpha");
    });

    it("cuts only the long document so the short one still goes in whole", () => {
        const short = "s".repeat(20);
        const long = "l".repeat(5000);

        const { text, truncated } = boundDocumentation(
            [
                { path: "short.md", content: short },
                { path: "long.md", content: long },
            ],
            500,
        );

        expect(truncated).toBe(1);
        expect(text).toContain(short);
        expect(text.length).toBeLessThanOrEqual(500);
    });

    it("gives two long documents an equal slice so neither drops out", () => {
        const { text } = boundDocumentation(
            [
                { path: "a.md", content: "a".repeat(5000) },
                { path: "b.md", content: "b".repeat(5000) },
            ],
            500,
        );

        const count = (character: string): number => text.split(character).length - 1;

        expect(Math.abs(count("a") - count("b"))).toBeLessThan(5);
        expect(count("b")).toBeGreaterThan(50);
    });
});
