import { describe, expect, it } from "vitest";
import type { TestimonioSummary } from "#layers/catalog/shared/types/TestimonioSummary";
import { sortByVolume } from "./sortByVolume";

const interview = (name: string, ...paths: (string | undefined)[]): TestimonioSummary => ({
    kind: "entrevista",
    slug: name,
    path: `/entrevista/${name}/`,
    name,
    volumes: paths.map((path) => ({ slug: path ?? name, name: path ?? name, path })),
});

const names = (list: TestimonioSummary[]) => list.map(({ name }) => name);

describe("sortByVolume", () => {
    it("puts the first volume's protagonists ahead of a later volume's", () => {
        const sorted = sortByVolume([
            interview("Ana", "/crisi-i-perspectiva/"),
            interview("Berta", "/la-transicion-politica-espanola/"),
        ]);

        expect(names(sorted)).toEqual(["Berta", "Ana"]);
    });

    it("ranks a protagonist in two volumes by the earlier one", () => {
        const sorted = sortByVolume([
            interview("Ana", "/el-crac-del-2008/"),
            interview("Berta", "/empenta-i-coratge/", "/la-transicion-politica-espanola/"),
        ]);

        expect(names(sorted)).toEqual(["Berta", "Ana"]);
    });

    it("puts anyone without a volume page last, keeping A to Z within each volume", () => {
        const sorted = sortByVolume([
            interview("Ana", undefined),
            interview("Berta", "/el-crac-del-2008/"),
            interview("Carla", "/el-crac-del-2008/"),
        ]);

        expect(names(sorted)).toEqual(["Berta", "Carla", "Ana"]);
    });
});
