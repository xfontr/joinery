import { addImports, createResolver } from "@nuxt/kit";
import type { Feature } from "../../feature";

const resolver = createResolver(import.meta.url);

const errorHead = {
    setup: () => {
        addImports({ name: "useErrorHead", from: resolver.resolve("./runtime/useErrorHead") });
    },
} satisfies Feature<object>;

export default errorHead;
