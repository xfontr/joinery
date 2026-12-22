import type { Root, RootContent } from "hast";
import rehypeParse from "rehype-parse";
import rehypeSanitize from "rehype-sanitize";
import rehypeStringify from "rehype-stringify";
import { unified } from "unified";
import { visit } from "unist-util-visit";

const DEMOTED = /^h([1-5])$/;

// The page's title is the only <h1>, and 0051 found one used as a subheading in 9% of the bodies
const demoteHeadings = () => (tree: Root) => {
    visit(tree, "element", (node) => {
        const level = DEMOTED.exec(node.tagName)?.[1];

        if (level) node.tagName = `h${Number(level) + 1}`;
    });
};

const parser = unified().use(rehypeParse, { fragment: true });

const sanitiser = unified()
    .use(rehypeParse, { fragment: true })
    .use(rehypeSanitize)
    .use(demoteHeadings)
    .use(rehypeStringify);

const stringifier = unified().use(rehypeStringify);

export const parseHtml = (html: string): Root => parser.parse(html);

export const stringifyHtml = (nodes: RootContent[]): string =>
    stringifier.stringify({ type: "root", children: nodes });

/** The body as markup safe for `v-html`: GitHub's schema, which also drops every inline `style`. */
export const toSafeHtml = (html: string): string => String(sanitiser.processSync(html));
