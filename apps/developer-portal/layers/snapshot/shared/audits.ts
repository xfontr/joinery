import type { Root, Table, TableRow } from "mdast";
import { fromMarkdown } from "mdast-util-from-markdown";
import { gfmFromMarkdown } from "mdast-util-gfm";
import { toString } from "mdast-util-to-string";
import { gfm } from "micromark-extension-gfm";
import type { AuditFinding } from "./types/AuditFinding.ts";
import type { AuditState } from "./types/AuditState.ts";
import type { FindingStatus } from "./types/FindingStatus.ts";

/** The vocabulary `docs/audits/README.md` documents, as the one copy every other spelling of it derives from. */
export const FINDING_STATUSES = ["open", "fixed", "wont-fix"] as const;
export const AUDIT_STATES = ["open", "in-progress", "closed"] as const;

const parse = (markdown: string): Root =>
    fromMarkdown(markdown, { extensions: [gfm()], mdastExtensions: [gfmFromMarkdown()] });

const cellsOf = (row: TableRow): string[] => row.children.map((cell) => toString(cell).trim());

interface FindingColumns {
    id: number;
    status: number;
}

const findingColumns = (cells: string[]): FindingColumns => {
    const header = cells.map((cell) => cell.toLowerCase());

    return { id: header.indexOf("id"), status: header.indexOf("status") };
};

const isFindingStatus = (value: string): value is FindingStatus =>
    (FINDING_STATUSES as readonly string[]).includes(value);

const findingOf = (
    cells: string[],
    columns: FindingColumns,
    category: string,
): AuditFinding | null => {
    const id = cells[columns.id] ?? "";
    if (!id) return null;

    const [word = "", ...rest] = (cells[columns.status] ?? "").split(/\s+/);
    const status = word.toLowerCase();

    return {
        id,
        category,
        status: isFindingStatus(status) ? status : null,
        ref: rest.join(" ") || null,
    };
};

const findingsIn = (table: Table, category: string): AuditFinding[] => {
    const [header, ...rows] = table.children;
    const columns = findingColumns(header ? cellsOf(header) : []);

    if (columns.id === -1 || columns.status === -1) return [];

    return rows
        .map((row) => findingOf(cellsOf(row), columns, category))
        .filter((finding) => finding !== null);
};

/** Every row of every table whose header has both an `ID` and a `Status` column; any other table is prose. */
export const parseFindings = (markdown: string): AuditFinding[] => {
    const findings: AuditFinding[] = [];
    let category = "";

    for (const node of parse(markdown).children) {
        if (node.type === "heading" && node.depth === 2) {
            category = toString(node)
                .replace(/^[^\p{L}\p{N}]+/u, "")
                .trim();
        } else if (node.type === "table") {
            findings.push(...findingsIn(node, category));
        }
    }

    return findings;
};

/** An unparsed status counts as open, so a typo keeps an audit on the list instead of quietly closing it. */
export const auditStateOf = (findings: AuditFinding[]): AuditState => {
    const open = findings.filter(
        (finding) => finding.status === "open" || finding.status === null,
    ).length;

    if (open === 0) return "closed";
    if (open === findings.length) return "open";

    return "in-progress";
};
