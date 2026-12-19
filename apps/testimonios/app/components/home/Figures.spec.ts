import { mountSuspended } from "@nuxt/test-utils/runtime";
import { describe, expect, it } from "vitest";
import type { Figure } from "~/types/Figure";
import Figures from "./Figures.vue";

const FIGURES = [
    { value: "10.000", label: "protagonistas" },
    { value: "52", label: "libros publicados" },
] satisfies Figure[];

describe("figures", () => {
    it("pairs each number with its own label, so a screen reader never hears a bare number", async () => {
        const wrapper = await mountSuspended(Figures, { props: { figures: FIGURES } });

        const pairs = wrapper
            .findAll("dl > div")
            .map((pair) => [pair.find("dt").text(), pair.find("dd").text()]);

        expect(pairs).toEqual([
            ["protagonistas", "10.000"],
            ["libros publicados", "52"],
        ]);
    });
});
