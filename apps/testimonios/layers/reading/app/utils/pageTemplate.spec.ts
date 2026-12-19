import { describe, expect, it } from "vitest";
import { pageTemplate } from "./pageTemplate";

describe("pageTemplate", () => {
    it("puts the legal notice on the standard layout", () => {
        expect(pageTemplate("aviso-legal")).toBe("standard");
    });

    it("puts a volume page on the libro layout", () => {
        expect(pageTemplate("crisi-i-perspectiva")).toBe("libro");
    });

    it.each(["test", "elementor-pagina-30883", "404.html"])(
        "assigns %s nothing, so it answers 404 instead of a page WordPress only drafted",
        (slug) => {
            expect(pageTemplate(slug)).toBeUndefined();
        },
    );
});
