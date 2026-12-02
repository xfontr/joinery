import type { ModuleDependencies, Nuxt } from "@nuxt/schema";

export interface Feature<T> {
    dependencies?: (options: T) => ModuleDependencies;
    setup?: (options: T, nuxt: Nuxt) => void | Promise<void>;
}
