import { mountSuspended } from "@nuxt/test-utils/runtime";
import { describe, expect, it } from "vitest";
import type { Quote } from "~/types/Quote";
import FeaturedQuote from "./FeaturedQuote.vue";

const QUOTE = {
    text: "Un texto muy valioso.",
    name: "Angela Merkel",
    role: "Canciller",
} satisfies Quote;

describe("featured quote", () => {
    it("hides its decorative quote marks from screen readers, which announce the quote already", async () => {
        const wrapper = await mountSuspended(FeaturedQuote, { props: { quote: QUOTE } });

        const marks = wrapper.findAll("blockquote [aria-hidden='true']");

        expect(marks.map((mark) => mark.text())).toEqual(["“", "”"]);
    });
});
