import { access, readFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fromMarkdown } from "mdast-util-from-markdown";
import { gfmFromMarkdown } from "mdast-util-gfm";
import { gfm } from "micromark-extension-gfm";
import { visit } from "unist-util-visit";
import { WORKSPACE_ROOT } from "./paths.ts";
import { git } from "./run.ts";

/**
 * Every inline link's and image's href outside code. A docs page that shows link syntax in a
 * sample is describing a link, not making one, and the remark plugin never sees it as one.
 */
export const hrefsIn = (source: string): string[] => {
    const tree = fromMarkdown(source, {
        extensions: [gfm()],
        mdastExtensions: [gfmFromMarkdown()],
    });
    const hrefs: string[] = [];

    visit(tree, ["link", "image"], (node) => {
        if (node.type !== "link" && node.type !== "image") return;

        const written = source.slice(0, node.position?.end.offset ?? 0);

        // `[site](<url>)` parses as a link to `url`; the brackets mark a placeholder to fill in
        hrefs.push(written.endsWith(`<${node.url}>)`) ? `<${node.url}>` : node.url);
    });

    return hrefs;
};

/**
 * Anchors and external links are somebody else's problem; only repo-relative paths are resolvable.
 * A `<placeholder>` is an instruction to whoever copies the doc, not a link, so it is never flagged.
 * A root-absolute `/path` is a route in a site's Markdown content, such as marina-roustan's posts.
 */
const isRepoRelative = (href: string): boolean =>
    !/^(?:[a-z]+:|\/|#)/i.test(href) && !href.includes("<");

const exists = async (path: string): Promise<boolean> => {
    try {
        await access(path);

        return true;
    } catch {
        return false;
    }
};

/**
 * Resolves against the filesystem, not the route table: these files are read on GitHub first, where
 * a link to `./layers` or to `./vite.config.ts` is valid.
 */
const isBroken = async (fromFile: string, href: string): Promise<boolean> => {
    const [target] = href.split("#");
    const path = target?.replace(/:\d+(?:-\d+)?$/, "");

    if (!path) return false;

    const absolute = resolve(dirname(resolve(WORKSPACE_ROOT, fromFile)), decodeURIComponent(path));

    return !(await exists(absolute)) && !(await exists(`${absolute}.md`));
};

/** Every relative link, in every tracked or unignored markdown file, whose target isn't on disk. */
export const brokenLinks = async (): Promise<{ file: string; message: string }[]> => {
    const paths = (
        await git(["ls-files", "--cached", "--others", "--exclude-standard", "--", "*.md"])
    )
        .split("\n")
        .filter(Boolean);

    const perFile = await Promise.all(
        paths.map(async (file) => {
            const absolute = resolve(WORKSPACE_ROOT, file);

            if (!(await exists(absolute))) return [];

            const hrefs = hrefsIn(await readFile(absolute, "utf8")).filter(isRepoRelative);
            const broken = await Promise.all(hrefs.map((href) => isBroken(file, href)));

            return hrefs
                .filter((_, index) => broken[index])
                .map((href) => ({ file, message: `links to \`${href}\`, which doesn't exist` }));
        }),
    );

    return perFile.flat();
};
