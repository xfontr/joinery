import { existsSync } from "node:fs";
import { resolve } from "node:path";
import type { Feature } from "./feature";

const FAVICONS = ["favicon.ico", "favicon.svg"];

const favicon = {
    setup: (_, { options }) => {
        const building = !options._prepare && !options.dev && !options.test;

        // `test` is `@nuxt/test-utils` loading the app for Vitest, which Nx's graph does in every deploy
        if (process.env.NUXT_SITE_ENV !== "production" || !building) return;

        const publicDirs = options._layers.map(({ config }) =>
            resolve(config.rootDir, config.dir?.public ?? "public"),
        );

        const found = publicDirs.some((dir) =>
            FAVICONS.some((file) => existsSync(resolve(dir, file))),
        );

        if (!found) {
            throw new Error(
                `A production build needs a favicon: add ${FAVICONS.join(" or ")} to public/.`,
            );
        }
    },
} satisfies Feature<object>;

export default favicon;
