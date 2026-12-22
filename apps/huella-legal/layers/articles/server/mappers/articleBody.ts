import type { Element, Root, RootContent } from "hast";
import rehypeSanitize, { defaultSchema, type Options as Schema } from "rehype-sanitize";
import { withTrailingSlash } from "ufo";
import { unified } from "unified";
import type { ArticleBody } from "#layers/articles/shared/types/ArticleBody";
import {
    eachElement,
    parseFragment,
    slugify,
    stringifyNodes,
    textContent,
} from "#layers/articles/server/utils/hast";
import { linkLawArticles } from "./lawLinks";
import { extractNotes } from "./note";
import { annotateHeadings } from "./tocItem";

const CLASS_MAP: Record<string, string> = {
    contenedor: "hl-note",
    "cita-larga": "hl-quote",
    "cita-corta": "hl-quote-short",
    "texto-importante": "hl-callout",
    "texto-destacado": "hl-highlight",
    "wp-block-table": "wp-block-table",
};

const BIBLIOGRAPHY_HEADING = /^(?:bibliografia|fuentes|referencias)(?:-bibliograficas)?$/;

const withoutClassLists = (attributes: NonNullable<Schema["attributes"]>): Schema["attributes"] =>
    Object.fromEntries(
        Object.entries(attributes).map(([tagName, definitions]) => [
            tagName,
            definitions.filter(
                (definition) => !(Array.isArray(definition) && definition[0] === "className"),
            ),
        ]),
    );

const SCHEMA: Schema = {
    ...defaultSchema,
    clobber: [],
    strip: ["script", "style"],
    tagNames: [...(defaultSchema.tagNames ?? []), "cite", "figcaption", "figure"],
    attributes: {
        ...withoutClassLists(defaultSchema.attributes ?? {}),
        img: [...(defaultSchema.attributes?.img ?? []), "sizes", "srcSet"],
        "*": [
            ...(defaultSchema.attributes?.["*"] ?? []),
            ["className", ...Object.values(CLASS_MAP)],
        ],
    },
};

const sanitizer = unified().use(rehypeSanitize, SCHEMA);

const sanitize = (tree: Root): Root => {
    eachElement(tree, (element) => {
        const { className } = element.properties;

        if (Array.isArray(className))
            element.properties.className = className.map((name) => CLASS_MAP[String(name)] ?? "");
    });

    return sanitizer.runSync(tree);
};

const isBibliographyHeading = (node: RootContent): boolean =>
    node.type === "element" &&
    /^h[1-6]$/.test(node.tagName) &&
    BIBLIOGRAPHY_HEADING.test(slugify(textContent(node)));

const listItemsOf = (list: Element): string[] =>
    list.children
        .filter((item): item is Element => item.type === "element" && Boolean(textContent(item)))
        .map((item) => stringifyNodes(item.children));

const referencesIn = (node: RootContent): string[] => {
    if (node.type !== "element" || !textContent(node)) return [];
    if (node.tagName !== "ul" && node.tagName !== "ol")
        return [stringifyNodes(node.tagName === "p" ? node.children : [node])];

    return listItemsOf(node);
};

const splitBibliography = (tree: Root): string[] => {
    const start = tree.children.findLastIndex(isBibliographyHeading);

    if (start === -1) return [];

    const references = tree.children.slice(start + 1).flatMap(referencesIn);

    if (references.length) tree.children = tree.children.slice(0, start);

    return references;
};

const lazyLoadImages = (tree: Root): void => {
    eachElement(tree, (element) => {
        if (element.tagName !== "img") return;

        element.properties.loading = "lazy";
        element.properties.decoding = "async";
    });
};

export interface Origins {
    siteUrl: string;
    wordpressUrl: string;
}

const bareHost = (url: URL): string => url.hostname.replace(/^www\./, "");

const isUpload = ({ pathname }: URL): boolean => pathname.startsWith("/wp-content/");

/** What WordPress keeps serving itself, such as uploads and its admin. */
const WORDPRESS_PATH = /^wp-/;

const rehostUrls = (tree: Root, { siteUrl, wordpressUrl }: Origins): void => {
    const site = bareHost(new URL(siteUrl));
    const wordpress = withTrailingSlash(wordpressUrl);
    const base = new URL(wordpress).pathname;

    const rehost = (value: string): string => {
        const url = URL.parse(value, siteUrl);

        if (!url || bareHost(url) !== site || !isUpload(url)) return value;

        return new URL(`${url.pathname.slice(1)}${url.search}`, wordpress).href;
    };

    const relink = (href: string): string => {
        const url = URL.parse(href);

        if (!url) return rehost(href);
        if (href.startsWith(wordpress) && !WORDPRESS_PATH.test(url.pathname.slice(base.length)))
            return `/${href.slice(wordpress.length)}`;
        if (bareHost(url) !== site || isUpload(url)) return rehost(href);

        return `${url.pathname}${url.search}${url.hash}`;
    };

    eachElement(tree, ({ tagName, properties }) => {
        if (tagName === "a" && typeof properties.href === "string")
            properties.href = relink(properties.href);

        if (tagName !== "img") return;

        const { src, srcSet } = properties;

        if (typeof src === "string") properties.src = rehost(src);
        if (srcSet)
            properties.srcSet = (Array.isArray(srcSet) ? srcSet : String(srcSet).split(","))
                .map((candidate) => String(candidate).trim().replace(/^\S+/, rehost))
                .join(", ");
    });
};

const splitLead = (nodes: RootContent[]): [RootContent[], RootContent[]] => {
    const end = nodes.findIndex((node) => node.type === "element" && node.tagName === "p") + 1;

    return [nodes.slice(0, end), nodes.slice(end)];
};

export const toArticleBody = (html: string, origins: Origins): ArticleBody => {
    const tree = sanitize(parseFragment(html));
    // Before the notes and references leave the tree, since they carry links too
    rehostUrls(tree, origins);

    // Notes close the post, after the bibliography, so they must leave before it is split off
    const notes = extractNotes(tree);
    const bibliography = splitBibliography(tree);
    const toc = annotateHeadings(tree);

    linkLawArticles(tree);
    lazyLoadImages(tree);

    const [lead, rest] = splitLead(tree.children);

    return { lead: stringifyNodes(lead), html: stringifyNodes(rest), toc, notes, bibliography };
};
