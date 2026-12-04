import { addNitroPlugin, createResolver } from "@nuxt/kit";
import type { Feature } from "../../feature";

const resolver = createResolver(import.meta.url);

const serverErrors = {
    setup: () => {
        addNitroPlugin(resolver.resolve("./runtime/serverErrors"));
    },
} satisfies Feature<object>;

export default serverErrors;
