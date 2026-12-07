import { existsSync } from "node:fs";
import { dirname, join } from "node:path";
import type { CreateNodes } from "@nx/devkit";

/** Gives every Nuxt project a `nuxt-prepare` target, which `nx.json` makes `.nuxt`'s readers wait on. */
export const createNodes: CreateNodes = [
    "**/nuxt.config.ts",
    (configFiles, _options, { workspaceRoot }) =>
        configFiles
            .map((file) => ({ file, root: dirname(file) }))
            // A layer has its own `nuxt.config.ts` but is part of its app, not a project
            .filter(({ root }) => existsSync(join(workspaceRoot, root, "package.json")))
            .map(({ file, root }) => [
                file,
                {
                    projects: {
                        [root]: {
                            targets: {
                                "nuxt-prepare": { command: "nuxi prepare", options: { cwd: root } },
                            },
                        },
                    },
                },
            ]),
];
