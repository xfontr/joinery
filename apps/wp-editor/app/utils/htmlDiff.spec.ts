import { describe, expect, it } from "vitest";
import { htmlDiff, htmlTokens } from "./htmlDiff.ts";

const stripHighlights = (html: string) => html.replace(/<\/?(?:ins|del)>/g, "");

describe("htmlDiff", () => {
    it("wraps only the changed words", () => {
        const { before, after } = htmlDiff("<p>la casa roja</p>", "<p>la casa azul</p>");

        expect(before).toBe("<p>la casa <del>roja</del></p>");
        expect(after).toBe("<p>la casa <ins>azul</ins></p>");
    });

    it("keeps each side's own markup intact when the structure changes", () => {
        const base = "<h2 class='x'>Título</h2><p>uno <b>dos</b></p>";
        const proposed = "<h2>Titulo</h2><ul><li>uno dos</li></ul>";
        const { before, after } = htmlDiff(base, proposed);

        expect(stripHighlights(before)).toBe(base);
        expect(stripHighlights(after)).toBe(proposed);
        expect(`${before}${after}`.replace(/<(ins|del)>[^<]*<\/\1>/g, "")).not.toMatch(
            /<(ins|del)>/,
        );
    });

    it("never highlights inside a style block", () => {
        const { after } = htmlDiff("<p>a</p>", "<style>p { color: red }</style><p>a</p>");

        expect(after).toBe("<style>p { color: red }</style><p>a</p>");
    });
});

describe("htmlTokens", () => {
    it("keeps a STYLE block whole even when its closing tag is written in another case", () => {
        expect(htmlTokens("<STYLE>p{}</style> <!-- x -->a")).toEqual([
            "<STYLE>p{}</style>",
            " ",
            "<!-- x -->",
            "a",
        ]);
    });

    // As a browser reads it: an unclosed style or comment runs to the end of the document
    it("keeps an unclosed style or comment whole to the end, and a stray < as text", () => {
        expect(htmlTokens("<style>p <!-- a> <")).toEqual(["<style>p <!-- a> <"]);
        expect(htmlTokens("a <!-- b")).toEqual(["a", " ", "<!-- b"]);
        expect(htmlTokens("x <")).toEqual(["x", " ", "<"]);
    });

    it("highlights a change in text that follows a literal <, rather than reading it as a tag", () => {
        const { after } = htmlDiff("<p>x < y and <b>z</b></p>", "<p>x < w and <b>z</b></p>");

        expect(after).toContain("<ins>w</ins>");
    });

    it("tokenizes a run of unclosed openers in linear time", () => {
        const html = "<style".repeat(50_000) + "<!--".repeat(50_000) + "<".repeat(50_000);
        const started = performance.now();

        htmlTokens(html);

        expect(performance.now() - started).toBeLessThan(1000);
    });
});
