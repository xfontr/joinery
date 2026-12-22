import { fromMarkdown } from "mdast-util-from-markdown";
import { gfmFromMarkdown } from "mdast-util-gfm";
import { toString } from "mdast-util-to-string";
import { gfm } from "micromark-extension-gfm";
import { SKIP, visit } from "unist-util-visit";
import { repoApiUrl } from "./github.ts";

const TEXT_BLOCKS = new Set(["paragraph", "heading", "tableCell"]);

/** The prose of a markdown body, one space between blocks; code and HTML are left out. */
const plainText = (markdown: string): string => {
    const tree = fromMarkdown(markdown, {
        extensions: [gfm()],
        mdastExtensions: [gfmFromMarkdown()],
    });

    const blocks: string[] = [];

    visit(tree, (node) => {
        if (!TEXT_BLOCKS.has(node.type)) return undefined;

        blocks.push(toString(node, { includeHtml: false }));

        return SKIP;
    });

    return blocks.join(" ").replace(/\s+/g, " ").trim();
};

/** One open issue normalized from the browser-side GitHub read. */
export interface Issue {
    number: number;
    title: string;
    body: string;
    url: string;
    labels: string[];
    assignees: string[];
    createdAt: string;
    updatedAt: string;
}

/** One line of an issue body for a row, its markdown syntax stripped rather than rendered. */
export const summarize = (body: string, length = 140): string => {
    const text = plainText(body);

    if (text.length <= length) return text;

    const cut = text.slice(0, length);
    const space = cut.lastIndexOf(" ");

    return `${(space > length * 0.6 ? cut.slice(0, space) : cut).trimEnd()}…`;
};

export const labelsOf = (issues: Issue[]): string[] =>
    [...new Set(issues.flatMap((issue) => issue.labels))].sort((a, b) => a.localeCompare(b));

interface IssueFilter {
    label?: string;
    search?: string;
}

export const filterIssues = (issues: Issue[], filter: IssueFilter): Issue[] => {
    const needle = filter.search?.trim().toLowerCase() ?? "";

    return issues.filter((issue) => {
        if (filter.label && filter.label !== "all" && !issue.labels.includes(filter.label))
            return false;
        if (needle.length === 0) return true;

        return `#${issue.number} ${issue.title} ${issue.body}`.toLowerCase().includes(needle);
    });
};

/** The half of GitHub's REST issue payload this app reads; everything else is dropped. */
export interface GithubIssue {
    number: number;
    title: string;
    body: string | null;
    html_url: string;
    labels: { name: string }[];
    assignees: { login: string }[];
    created_at: string;
    updated_at: string;
    /** Set only on a pull request, which the issues endpoint returns alongside the issues. */
    pull_request?: unknown;
}

/** `html_url`, not `url` — the latter is the API's own address for the issue and renders as JSON. */
const toIssue = (issue: GithubIssue): Issue => ({
    number: issue.number,
    title: issue.title,
    body: issue.body ?? "",
    url: issue.html_url,
    labels: issue.labels.map(({ name }) => name),
    assignees: issue.assignees.map(({ login }) => login),
    createdAt: issue.created_at,
    updatedAt: issue.updated_at,
});

/** A pull request is an issue to this endpoint and is not one here. */
export const toIssues = (payload: GithubIssue[]): Issue[] =>
    payload.filter((item) => item.pull_request === undefined).map(toIssue);

export const issuesApiUrl = (repoUrl: string): string | null => repoApiUrl(repoUrl, "issues");

/** The browser-side GitHub read, including a displayable error when it could not complete. */
export interface IssuesRead {
    fetchedAt: string;
    error: string | null;
    issues: Issue[];
}

export const sortIssues = (issues: Issue[]): Issue[] =>
    issues.slice().sort((a, b) => b.updatedAt.localeCompare(a.updatedAt) || b.number - a.number);
