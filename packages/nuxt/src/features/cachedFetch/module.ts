import { addImports, createResolver } from "@nuxt/kit";
import type { Feature } from "../../feature";

const resolver = createResolver(import.meta.url);

const from = resolver.resolve("./runtime/useCachedFetch");

const cachedFetch = {
    setup: (_, { options }) => {
        addImports({ name: "useCachedFetch", from });

        options.optimization.keyedComposables.push({
            name: "useCachedFetch",
            source: from,
            argumentLength: 3,
        });
    },
} satisfies Feature<object>;

export default cachedFetch;
