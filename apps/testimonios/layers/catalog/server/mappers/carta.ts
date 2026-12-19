import type { Entry } from "@joinery/content";
import { toText } from "hast-util-to-text";
import rehypeParse from "rehype-parse";
import { unified } from "unified";
import type { Carta } from "#layers/catalog/shared/types/Carta";
import { toPicture } from "./picture";
import { toProtagonist } from "./protagonist";

const parser = unified().use(rehypeParse, { fragment: true });

// The page sets each letter in <q>, which adds its own marks
const QUOTE_MARKS = new Set([" ", "«", "»", '"', "“", "”", "„"]);

const trimQuoteMarks = (text: string): string => {
    let start = 0;
    let end = text.length;

    while (start < end && QUOTE_MARKS.has(text.charAt(start))) start++;
    while (end > start && QUOTE_MARKS.has(text.charAt(end - 1))) end--;

    return text.slice(start, end);
};

export const toLetterText = (html: string): string =>
    trimQuoteMarks(toText(parser.parse(html)).replaceAll(/\s+/g, " "));

export const toCarta = (entry: Entry): Carta => {
    const protagonist = toProtagonist(entry.title);

    return {
        slug: entry.slug,
        ...protagonist,
        text: toLetterText(entry.body.value),
        date: entry.publishedAt?.slice(0, 10),
        image: toPicture(entry.image, protagonist.name),
    };
};
