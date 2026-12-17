import { credentialsFrom, type WordPressCredentials } from "../../server/adapters/wordpress.ts";
import { requireEnv } from "../../shared/refusal.ts";

export const storePath = (): string =>
    requireEnv("NUXT_EDITOR_STORE", process.env.NUXT_EDITOR_STORE);

export const credentials = (): WordPressCredentials =>
    credentialsFrom({
        baseURL: process.env.NUXT_WORDPRESS_BASE_URL,
        username: process.env.NUXT_WORDPRESS_USERNAME,
        applicationPassword: process.env.NUXT_WORDPRESS_APPLICATION_PASSWORD,
    });
