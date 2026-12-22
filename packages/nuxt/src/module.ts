import { defineNuxtModule, hasNuxtModule } from "@nuxt/kit";
import type { ModuleDependencies, Nuxt } from "@nuxt/schema";
import type { Feature } from "./feature";
import cachedFetch from "#features/cachedFetch/module";
import env, { type EnvOptions } from "#features/env/module";
import errorHead from "#features/errorHead/module";
import head, { type HeadOptions } from "#features/head/module";
import hydration from "#features/hydration/module";
import favicon from "./favicon";
import performance from "#features/performance/module";
import security from "#features/security/module";
import seo, { type SeoOptions } from "#features/seo/module";
import serverErrors from "#features/serverErrors/module";

export interface ModuleOptions {
    env?: EnvOptions;
    seo?: SeoOptions;
    head?: HeadOptions | boolean;
    errorHead?: boolean;
    cachedFetch?: boolean;
    performance?: boolean;
    hydration?: boolean;
    security?: boolean;
    serverErrors?: boolean;
}

type FeatureKey = keyof ModuleOptions;

const FEATURES = {
    env,
    seo,
    head,
    errorHead,
    cachedFetch,
    performance,
    hydration,
    security,
    serverErrors,
} as const satisfies Record<FeatureKey, Feature<never>>;

const enabled = (options: ModuleOptions): [Feature<unknown>, unknown][] =>
    (Object.keys(FEATURES) as FeatureKey[])
        .filter((key) => options[key] !== undefined && options[key] !== false)
        .map((key): [Feature<unknown>, unknown] => [
            FEATURES[key] as Feature<unknown>,
            options[key] === true ? {} : options[key],
        ]);

const I18N_FEATURES: FeatureKey[] = ["seo", "head", "errorHead"];

// `moduleDependencies` runs before Nuxt resolves this module's options, so it reads the raw key
const configured = (nuxt: Nuxt): ModuleOptions =>
    (nuxt.options as unknown as { joinery?: ModuleOptions }).joinery ?? {};

export default defineNuxtModule<ModuleOptions>({
    meta: { name: "@joinery/nuxt", configKey: "joinery" },

    moduleDependencies: (nuxt): ModuleDependencies =>
        Object.assign(
            {},
            ...enabled(configured(nuxt)).map(([feature, value]) => feature.dependencies?.(value)),
        ) as ModuleDependencies,

    setup: (options, nuxt) => {
        const needI18n = I18N_FEATURES.filter(
            (key) => options[key] !== undefined && options[key] !== false,
        );

        if (needI18n.length > 0 && !hasNuxtModule("@nuxtjs/i18n", nuxt)) {
            throw new Error(
                `joinery: ${needI18n.join(", ")} read \`$i18n\`, so list "@nuxtjs/i18n" before "@joinery/nuxt" in modules.`,
            );
        }

        favicon.setup({}, nuxt);
        for (const [feature, value] of enabled(options)) feature.setup?.(value, nuxt);
    },
});
