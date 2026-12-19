import type { Element, ElementContent, Root } from "hast";
import { findAndReplace } from "hast-util-find-and-replace";
import { textContent } from "#layers/articles/server/utils/hast";
import { type Law, LAWS, toBoeUrl } from "#layers/articles/server/utils/laws";

const ARTICLE = String.raw`\d+(?:\.\d+)*(?:\s(?:bis|ter|quater|quinquies|sexies|septies|octies|nonies|decies)(?!\p{L}))?(?:\.?[ºª°])?(?:\.?\s?[a-z]\))?`;
const SEPARATOR = String.raw`,\s(?:y\s)?|\s(?:[yeoua]|al)\s|\s?[-–]\s?`;
const CONNECTOR = String.raw`\s?,?\s?(?:(?:de|del|la|el|los|nuestra|nuestro|vigente|actual)\s)*`;
// "Código Civil y Comercial de la Nación", "Constitución Nacional", "C.P.C.": another country's law
const OTHER_LAW = String.raw`(?![\p{L}\d]|\.?\p{Lu}|\.?,?\s(?:y\s(?:C\.|[Cc]omercial)|[Nn]acional|[Ff]ederal|[Pp]olítica|[Aa]rgentin|[Cc]olombian|[Mm]exican|[Cc]hilen|[Ii]talian|[Ff]rances|[Aa]lem|[Pp]ortugu|[Cc]atal|de\s(?!1978|1995|1889)(?:la\s)?[\p{Lu}\d]))`;

// The BOE page opens on today's wording, not the repealed one the author means
const REPEALED = String.raw`(?<!(?:[Aa]ntiguos?|[Dd]erogados?)\s)`;

const CITATIONS = LAWS.map((law) => ({
    law,
    pattern: new RegExp(
        String.raw`${REPEALED}(?<!\p{L})([Aa]rt(?:[ií]culos?|s?\.?)\s?)(${ARTICLE}(?:(?:${SEPARATOR})${ARTICLE})*)(${CONNECTOR}(?:${law.names})${OTHER_LAW})`,
        "gu",
    ),
}));

const UNLINKED = ["a", "sup", "h1", "h2", "h3", "h4", "h5", "h6"];

const FOREIGN_LAW = /argentin|colombian?|m[eé]xic|italian|chilen/giu;
/** A Spanish article names another country once or twice; one about its law never stops. */
const FOREIGN_MENTIONS = 3;

const toArticleKey = (citation: string): string => {
    const [number = "", suffix = ""] = citation.split(/\s/);
    // "1.902" groups thousands, "24.2" is a paragraph of article 24
    const article = /^[1-9]\.\d{3}(?!\d)/.test(number) ? number.replace(".", "") : number;

    return `${Number.parseInt(article, 10)}${/^\p{L}+$/u.test(suffix) ? suffix : ""}`;
};

const toLink = (law: Law, citation: string, label: string): ElementContent => {
    const key = toArticleKey(citation);

    if (law.lastArticle && Number.parseInt(key, 10) > law.lastArticle)
        return { type: "text", value: label };

    const anchor = law.anchors?.[key] ?? (law.anchorPrefix && `${law.anchorPrefix}${key}`);

    return {
        type: "element",
        tagName: "a",
        properties: {
            href: toBoeUrl(law.boeId, anchor),
            target: "_blank",
            rel: ["noopener"],
            dataLaw: anchor && `${law.boeId}/${anchor}`,
        },
        children: [{ type: "text", value: label }],
    } satisfies Element;
};

const toLinks =
    (law: Law) =>
    (match: string, head: string, articles: string, name: string): ElementContent[] => {
        const parts = articles.split(new RegExp(`(${SEPARATOR})`, "u"));

        if (parts.length === 1) return [toLink(law, articles, match)];

        return [
            { type: "text", value: head },
            ...parts.map((part, index): ElementContent =>
                index % 2 ? { type: "text", value: part } : toLink(law, part, part),
            ),
            { type: "text", value: name },
        ];
    };

/** Links each Spanish law article the text cites by name to its current wording in the BOE. */
export const linkLawArticles = (tree: Root): void => {
    if ((textContent(tree).match(FOREIGN_LAW) ?? []).length >= FOREIGN_MENTIONS) return;

    findAndReplace(
        tree,
        CITATIONS.map(({ law, pattern }) => [pattern, toLinks(law)]),
        { ignore: UNLINKED },
    );
};
