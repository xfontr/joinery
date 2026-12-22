import type { Finding } from "./findings.ts";

const BOUNDARIES_PATH = "packages/configs/src/eslint/lib/boundaries.ts";
const README_PATH = "README.md";
const BOUNDARIES_DOC_PATH = "docs/concepts/boundaries.md";

/** Every `sourceTag:` in the enforced copy of the tag table. */
export const tagsInBoundaries = (source: string): string[] =>
    [...source.matchAll(/sourceTag:\s*"([^"]+)"/g)].map((match) => match[1] ?? "");

/** Every tag named in the leftmost column of the boundaries doc's tag tables. */
export const tagsInDocTable = (doc: string): string[] =>
    doc
        .split("\n")
        .map((line) => /^\| `((?:type|scope):[^`]+)`/.exec(line)?.[1] ?? "")
        .filter(Boolean);

/** Project directories listed between the README's `docs:map:layout` markers. */
export const projectsInLayoutBlock = (readme: string): string[] => {
    const block =
        /<!-- docs:map:layout -->([\s\S]*?)<!-- \/docs:map:layout -->/.exec(readme)?.[1] ?? "";

    return [...block.matchAll(/^\s{4}([\w-]+)\//gm)].map((match) => match[1] ?? "");
};

export const compareTagTables = (boundaries: string, doc: string): Finding[] => {
    const enforced = tagsInBoundaries(boundaries);
    const documented = tagsInDocTable(doc);

    const undocumented = enforced.filter((tag) => !documented.includes(tag));
    const unenforced = documented.filter((tag) => !enforced.includes(tag));

    const findings: Finding[] = [];

    if (undocumented.length > 0) {
        findings.push({
            id: "tag-table-undocumented",
            title: "A tag is enforced but not documented",
            detail: `${undocumented.join(", ")} appears in boundaries.ts with no row in the boundaries doc's tag table.`,
            evidence: [BOUNDARIES_PATH, BOUNDARIES_DOC_PATH],
        });
    }

    if (unenforced.length > 0) {
        findings.push({
            id: "tag-table-unenforced",
            title: "A tag is documented but not enforced",
            detail: `${unenforced.join(", ")} has a boundaries doc row but no depConstraints entry.`,
            evidence: [BOUNDARIES_DOC_PATH, BOUNDARIES_PATH],
        });
    }

    return findings;
};

export const compareLayoutBlock = (readme: string, projectRoots: string[]): Finding[] => {
    const listed = projectsInLayoutBlock(readme);

    const missing = projectRoots
        .map((root) => root.split("/").at(-1) ?? "")
        .filter((directory) => directory && !listed.includes(directory));

    if (missing.length === 0) return [];

    return [
        {
            id: "layout-block-incomplete",
            title: "A project is missing from the workspace layout",
            detail: `${missing.join(", ")} exists in the workspace but is not in the README layout block.`,
            evidence: [README_PATH],
        },
    ];
};
