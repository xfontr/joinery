import { RuleTester } from "eslint";
import tseslint from "typescript-eslint";
import { describe, it } from "vitest";
import noParentImports from "./noParentImports.ts";

RuleTester.describe = describe;
RuleTester.it = it;
RuleTester.itOnly = it.only;

const ruleTester = new RuleTester({ languageOptions: { parser: tseslint.parser } });

const IN_LAYER = "/repo/apps/site/layers/genres/server/api/menu.get.ts";

ruleTester.run("no-parent-imports", noParentImports, {
    valid: [
        { code: 'import { toPhoto } from "./photo";', filename: IN_LAYER },
        {
            code: 'import type { Photo } from "#layers/genres/shared/types/Photo";',
            filename: IN_LAYER,
        },
        { code: 'import { a } from "../shared/a";', filename: "/repo/apps/site/app/utils/b.ts" },
        { code: 'const path = "../templates/site";', filename: IN_LAYER },
    ],
    invalid: [
        {
            code: 'import type { Photo } from "../../shared/types/Photo";',
            filename: IN_LAYER,
            output: 'import type { Photo } from "#layers/genres/shared/types/Photo";',
            errors: [{ messageId: "parent" }],
        },
        {
            code: 'import { GENRES } from "../../../genres/shared/constants";',
            filename: "/repo/apps/site/layers/gallery/app/pages/index.ts",
            output: 'import { GENRES } from "#layers/genres/shared/constants";',
            errors: [{ messageId: "parent" }],
        },
        {
            code: 'import { dateFormats } from "../../../../i18n/dateFormats";',
            filename: "/repo/apps/site/layers/articles/app/utils/date.ts",
            output: 'import { dateFormats } from "~~/i18n/dateFormats";',
            errors: [{ messageId: "parent" }],
        },
        {
            code: 'export { toPhoto } from "../mappers/photo";',
            filename: IN_LAYER,
            output: 'export { toPhoto } from "#layers/genres/server/mappers/photo";',
            errors: [{ messageId: "parent" }],
        },
        {
            code: 'vi.mock("../services/articleIndex", () => ({}));',
            filename: IN_LAYER,
            output: 'vi.mock("#layers/genres/server/services/articleIndex", () => ({}));',
            errors: [{ messageId: "parent" }],
        },
        {
            code: 'const page = () => import("../pages/search.vue");',
            filename: "/repo/apps/site/layers/search/app/composables/useSearch.ts",
            output: 'const page = () => import("#layers/search/app/pages/search.vue");',
            errors: [{ messageId: "parent" }],
        },
        {
            code: 'import data from "../../../../../data/x.json";',
            filename: "/repo/apps/site/layers/a/server/b.ts",
            errors: [{ messageId: "outside" }],
        },
    ],
});
