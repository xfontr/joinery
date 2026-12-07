import { existsSync } from "node:fs";
import { resolve } from "node:path";
import type { Feature } from "./feature";

const FAVICONS = ["favicon.ico", "favicon.svg"];

const favicon = {
    setup: (_, { options }) => {
        if (process.env.NUXT_SITE_ENV !== "production" || options._prepare || options.dev) return;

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
