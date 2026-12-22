import type { Element } from "hast";
import { eachElement, parseFragment, textContent } from "#layers/articles/server/utils/hast";

export interface LawArticle {
    law: string;
    title: string;
    paragraphs: string[];
    /** When this wording came into force. */
    inForceSince?: string;
    url: string;
}

const toDay = (value: unknown): string =>
    typeof value === "string" ? value.replace(/^(\d{4})(\d{2})(\d{2})$/, "$1-$2-$3") : "";

const hasClass = (element: Element, name: string): boolean =>
    Array.isArray(element.properties.className) && element.properties.className.includes(name);

/** The wording in force on `today`; BOE lists them oldest first and publishes some ahead of time. */
export const toLawArticle = (
    xml: string,
    today: string,
): Pick<LawArticle, "title" | "paragraphs" | "inForceSince"> | undefined => {
    const versions: { since: string; element: Element }[] = [];

    eachElement(parseFragment(xml), (element) => {
        if (element.tagName === "version")
            versions.push({ since: toDay(element.properties.fecha_vigencia), element });
    });

    const current = versions.findLast(({ since }) => since <= today);

    if (!current) return undefined;

    // BOE's amendment notes sit in a blockquote, so only direct children are the law's own text
    const texts = current.element.children.filter(
        (node): node is Element => node.type === "element" && node.tagName === "p",
    );

    const heading = texts.find((node) => hasClass(node, "articulo"));

    return {
        title: heading ? textContent(heading).replace(/\.$/, "") : "",
        paragraphs: texts
            .filter((node) => node !== heading)
            .map(textContent)
            .filter(Boolean),
        // Noon, since Madrid ran behind UTC until 1901 and midnight would show the day before
        inForceSince: current.since ? `${current.since}T12:00:00Z` : undefined,
    };
};
