import { addNitroPlugin, createResolver } from "@nuxt/kit";
import type { Feature } from "../../feature";

const resolver = createResolver(import.meta.url);

const serverErrors = {
    setup: () => {
        addNitroPlugin(resolver.resolve("./runtime/cdn"));
        addNitroPlugin(resolver.resolve("./runtime/errorLog"));
    },
} satisfies Feature<object>;

export default serverErrors;
