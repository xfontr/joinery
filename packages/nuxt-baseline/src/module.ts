import { defineNuxtModule } from "@nuxt/kit";
import type { ModuleDependencies, Nuxt } from "@nuxt/schema";
import type { Feature } from "./feature";
import env, { type EnvOptions } from "#features/env/module";
import errorHead from "#features/errorHead/module";
import head, { type HeadOptions } from "#features/head/module";
import hydration from "#features/hydration/module";
import performance from "#features/performance/module";
import security from "#features/security/module";
import seo, { type SeoOptions } from "#features/seo/module";
import serverErrors from "#features/serverErrors/module";

export interface BaselineOptions {
    env?: EnvOptions;
    seo?: SeoOptions;
    head?: HeadOptions | boolean;
    errorHead?: boolean;
    performance?: boolean;
    hydration?: boolean;
    security?: boolean;
    serverErrors?: boolean;
}

type FeatureKey = keyof BaselineOptions;

// Set up in this order, whatever order the app writes its keys in
const FEATURES = {
    env,
    seo,
    head,
    errorHead,
    performance,
    hydration,
    security,
    serverErrors,
} as const satisfies Record<FeatureKey, Feature<never>>;

const enabled = (options: BaselineOptions): [Feature<unknown>, unknown][] =>
    (Object.keys(FEATURES) as FeatureKey[]).flatMap((key) => {
        const value: unknown = options[key];

        if (value === undefined || value === false) return [];

        return [[FEATURES[key] as Feature<unknown>, value === true ? {} : value]];
    });

// `moduleDependencies` runs before Nuxt resolves this module's options, so it reads the raw key
const configured = (nuxt: Nuxt): BaselineOptions =>
    (nuxt.options as unknown as { joinery?: BaselineOptions }).joinery ?? {};

export default defineNuxtModule<BaselineOptions>({
    meta: { name: "@joinery/nuxt-baseline", configKey: "joinery" },

    defaults: {},

    moduleDependencies: (nuxt): ModuleDependencies =>
        Object.assign(
            {},
            ...enabled(configured(nuxt)).map(([feature, value]) => feature.dependencies?.(value)),
        ) as ModuleDependencies,

    setup: async (options, nuxt) => {
        for (const [feature, value] of enabled(options)) {
            // eslint-disable-next-line no-await-in-loop -- a feature may build on one before it
            await feature.setup?.(value, nuxt);
        }
    },
});
