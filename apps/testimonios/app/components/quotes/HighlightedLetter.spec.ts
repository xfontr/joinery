import { mountSuspended } from "@nuxt/test-utils/runtime";
import { describe, expect, it } from "vitest";
import type { Quote } from "~/types/Quote";
import HighlightedLetter from "./HighlightedLetter.vue";

const QUOTE = {
    text: "A fine addition. I have forwarded one to the President. Thank you.",
    name: "Alan D. Solomont",
    role: "Embajador",
} satisfies Quote;

const mountLetter = (highlight?: string) =>
    mountSuspended(HighlightedLetter, { props: { label: "Carta", quote: QUOTE, highlight } });

describe("highlighted letter", () => {
    it("marks only the chosen sentence and keeps the whole quote around it", async () => {
        const wrapper = await mountLetter("I have forwarded one to the President.");

        const quote = wrapper.find("blockquote");

        expect([quote.find("mark").text(), quote.text()]).toEqual([
            "I have forwarded one to the President.",
            QUOTE.text,
        ]);
    });

    it("prints the quote unmarked when the sentence isn't in it, rather than losing any of it", async () => {
        const wrapper = await mountLetter("Not in the letter.");

        const quote = wrapper.find("blockquote");

        expect([quote.find("mark").exists(), quote.text()]).toEqual([false, QUOTE.text]);
    });
});
