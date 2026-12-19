import rehypeParse from "rehype-parse";
import rehypeSanitize from "rehype-sanitize";
import rehypeStringify from "rehype-stringify";
import { unified } from "unified";

export interface HastNode {
    type: string;
    tagName?: string;
    value?: string;
    properties?: Record<string, unknown>;
    children?: HastNode[];
}

// The page's title is the only <h1>, and 0051 found one used as a subheading in 9% of the bodies
const demoteHeadings = (node: HastNode): void => {
    const level = /^h([1-5])$/.exec(node.tagName ?? "")?.[1];

    if (level) node.tagName = `h${Number(level) + 1}`;

    node.children?.forEach(demoteHeadings);
};

const parser = unified().use(rehypeParse, { fragment: true });

const sanitiser = unified()
    .use(rehypeParse, { fragment: true })
    .use(rehypeSanitize)
    .use(() => demoteHeadings)
    .use(rehypeStringify);

const stringifier = unified().use(rehypeStringify);

export const parseHtml = (html: string): HastNode => parser.parse(html);

export const stringifyHtml = (nodes: HastNode[]): string =>
    stringifier.stringify({ type: "root", children: nodes } as never);

/** The body as markup safe for `v-html`: GitHub's schema, which also drops every inline `style`. */
export const toSafeHtml = (html: string): string => String(sanitiser.processSync(html));
