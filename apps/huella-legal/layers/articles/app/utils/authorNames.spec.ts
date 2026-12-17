import { describe, expect, it } from "vitest";
import { authorNames } from "./authorNames";

describe("authorNames", () => {
    it("joins co-authors the way the byline does, not with commas alone", () => {
        const authors = [{ name: "Ana Gil" }, { name: "Luis Mas" }, { name: "Eva Ros" }];

        expect(authorNames(authors, "es-ES")).toBe("Ana Gil, Luis Mas y Eva Ros");
    });
});
