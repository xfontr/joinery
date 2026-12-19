import { addServerImports, createResolver, defineNuxtModule, useLogger } from "@nuxt/kit";
import { UndefinedVendorError } from "#core/domain/errors";
import { isVendorName, VENDOR_NAMES, type VendorConfig } from "#core/registry";
import { CACHE_DEFAULTS, type ContentConfig } from "./config";

const ENV_PREFIX = "NUXT_CONTENT_VENDOR";

const envName = (field: string): string =>
    field.replaceAll(/([a-z\d])([A-Z])/g, "$1_$2").toUpperCase();

/** The env vars a vendor config leaves to the environment: one per field it sets to `""`. */
export const vendorEnv = ({ baseURL, options }: VendorConfig): string[] => [
    ...(baseURL === "" ? [`${ENV_PREFIX}_BASE_URL`] : []),
    ...Object.entries((options ?? {}) as Record<string, unknown>)
        .filter(([, value]) => value === "")
        .map(([field]) => `${ENV_PREFIX}_OPTIONS_${envName(field)}`),
];

export default defineNuxtModule<ContentConfig>({
    meta: { name: "@joinery/content/nuxt", configKey: "content" },

    defaults: { cache: CACHE_DEFAULTS },

    setup: (resolvedOptions, nuxt) => {
        const resolver = createResolver(import.meta.url);

        const name: string | undefined = resolvedOptions.vendor?.name;

        if (!isVendorName(name)) throw new UndefinedVendorError(name, VENDOR_NAMES);

        nuxt.options.runtimeConfig.content = resolvedOptions;

        const unset = vendorEnv(resolvedOptions.vendor).filter((env) => !process.env[env]);

        if (unset.length > 0 && !nuxt.options._prepare && !nuxt.options.test) {
            const message = `The content vendor's env vars are unset: ${unset.join(", ")}`;

            if (process.env.NUXT_SITE_ENV === "production") throw new Error(message);
            if (nuxt.options.dev) useLogger("joinery:content").warn(message);
        }

        addServerImports([
            {
                name: "useContent",
                from: resolver.resolve("./runtime/server/utils/useContent"),
            },
        ]);
    },
});
