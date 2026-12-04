import { addNitroPlugin, addPlugin, createResolver } from "@nuxt/kit";
import type { Feature } from "../../feature";

const resolver = createResolver(import.meta.url);

const hydration = {
    setup: () => {
        addNitroPlugin(resolver.resolve("./runtime/deferHydration"));
        addPlugin(
            { src: resolver.resolve("./runtime/replayClick.client"), mode: "client" },
            { append: true },
        );
    },
} satisfies Feature<object>;

export default hydration;
