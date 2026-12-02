import { useLogger } from "@nuxt/kit";
import type { Feature } from "../../feature";

export type EnvOptions = Record<string, string[]>;

const env = {
    setup: (required, { options }) => {
        if (options._prepare || options.test) return;

        const unset = Object.values(required)
            .flat()
            .filter((name) => !process.env[name]);

        if (!unset.length) return;

        const message = `Required env vars are unset: ${unset.join(", ")}`;

        if (process.env.NUXT_SITE_ENV === "production") throw new Error(message);
        if (options.dev) useLogger("joinery:env").warn(message);
    },
} satisfies Feature<EnvOptions>;

export default env;
