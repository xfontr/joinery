import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { createNodes } from "./plugin.ts";

const [, infer] = createNodes;

let workspaceRoot: string;

const touch = (path: string) => {
    mkdirSync(join(workspaceRoot, path, ".."), { recursive: true });
    writeFileSync(join(workspaceRoot, path), "{}");
};

const inferred = async (files: string[]) =>
    Object.fromEntries(
        (await infer(files, undefined, { workspaceRoot, nxJsonConfiguration: {} })).flatMap(
            ([, result]) => Object.entries(result.projects ?? {}),
        ),
    );

describe("nuxt-prepare plugin", () => {
    beforeEach(() => {
        workspaceRoot = mkdtempSync(join(tmpdir(), "nx-plugin-"));
    });

    afterEach(() => {
        rmSync(workspaceRoot, { recursive: true, force: true });
    });

    it("gives a Nuxt project the target, run from its own folder", async () => {
        touch("apps/site/package.json");
        touch("apps/site/nuxt.config.ts");

        const projects = await inferred(["apps/site/nuxt.config.ts"]);

        expect(projects["apps/site"]?.targets?.["nuxt-prepare"]).toEqual({
            command: "nuxi prepare",
            options: { cwd: "apps/site" },
        });
    });

    it("turns no layer into a project of its own", async () => {
        touch("apps/site/package.json");
        touch("apps/site/layers/design/nuxt.config.ts");

        expect(await inferred(["apps/site/layers/design/nuxt.config.ts"])).toEqual({});
    });
});
