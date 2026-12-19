import { fakeEntry } from "@joinery/content/testing";
import { describe, expect, it } from "vitest";
import { toCarta, toLetterText } from "./carta";

describe("toLetterText", () => {
    it("drops WordPress's markup and decodes its entities, so no tag or &#8217; reaches the quote", () => {
        expect(toLetterText("<p>Des de l&#8217;esforç <b>col·lectiu</b>.</p>")).toBe(
            "Des de l’esforç col·lectiu.",
        );
    });

    it("strips the marks around a letter, since the page quotes it again", () => {
        expect(toLetterText("<p>» Con mi felicitación más sincera.»</p>")).toBe(
            "Con mi felicitación más sincera.",
        );
    });

    it("keeps paragraphs apart with a space instead of gluing their words", () => {
        expect(toLetterText("<p>Muchas gracias.</p><p>Un saludo.</p>")).toBe(
            "Muchas gracias. Un saludo.",
        );
    });
});

describe("toCarta", () => {
    it("dates a letter by its day, the form the list prints", () => {
        const entry = fakeEntry({
            title: "Artur Mas. President",
            publishedAt: "2012-08-01T10:31:20Z",
        });

        expect(toCarta(entry)).toMatchObject({ name: "Artur Mas", date: "2012-08-01" });
    });
});
