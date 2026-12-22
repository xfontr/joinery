import { posix } from "node:path";

const ROOT_BEHAVIOUR_FILES = new Set([
    "package.json",
    "pnpm-workspace.yaml",
    "nx.json",
    ".github/dependabot.yml",
    ".github/CODEOWNERS",
]);

const EXCLUDED = [
    /(^|\/)(node_modules|coverage|dist|build|\.nuxt|\.output|storybook-static|\.report)(\/|$)/,
    /(^|\/)(__fixtures__|fixtures?|mocks?)(\/|$)/,
    /(^|\/)(pnpm-lock\.yaml|package-lock\.json|yarn\.lock|bun\.lockb)$/,
    /\.(?:spec|test)\.[^./]+$/,
    /\.stories?\.[^./]+$/,
    /\.snap$/,
];

const PUBLIC_SURFACE = [
    /^(.+\/)?package\.json$/,
    /^(.+\/)?nuxt\.config\.[^/]+$/,
    /^packages\/[^/]+\/src(?:\/|$)/,
    /^infrastructure\/scripts\/src(?:\/|$)/,
    /^apps\/[^/]+\/(?:app|server|composables|middleware|modules|pages|plugins|shared)(?:\/|$)/,
    /^packages\/configs\/src\/eslint\/lib\/boundaries\.[^/]+$/,
    /^\.github\/workflows\//,
];

/** Whether a changed file can alter something a README or CLAUDE.md documents. */
export const isPublicSurface = (file: string): boolean =>
    file !== "docs/FEATURES.md" &&
    !EXCLUDED.some((pattern) => pattern.test(file)) &&
    (ROOT_BEHAVIOUR_FILES.has(file) || PUBLIC_SURFACE.some((pattern) => pattern.test(file)));

const touchesRootBehaviour = (files: string[]): boolean =>
    files.some((file) => ROOT_BEHAVIOUR_FILES.has(file) || file.startsWith(".github/workflows/"));

const projectRootOf = (file: string): string | undefined =>
    /^(?:apps|packages|infrastructure)\/[^/]+/.exec(file)?.[0];

const nearestReadme = (
    file: string,
    root: string,
    exists: (path: string) => boolean,
): string | undefined => {
    for (let dir = posix.dirname(file); dir.startsWith(root); dir = posix.dirname(dir)) {
        const candidate = posix.join(dir, "README.md");
        if (exists(candidate)) return candidate;
        if (dir === root) break;
    }

    const projectReadme = posix.join(root, "README.md");

    return exists(projectReadme) ? projectReadme : undefined;
};

const ancestorsOf = (file: string): string[] => {
    const dirs: string[] = [];

    for (let dir = posix.dirname(file); ; dir = posix.dirname(dir)) {
        dirs.push(dir);
        if (dir === ".") return dirs;
    }
};

/** Repo-relative docs the review reads: each change's nearest README and every CLAUDE.md above it. */
export const documentationPaths = (
    changedFiles: string[],
    exists: (path: string) => boolean,
): string[] => {
    const paths = new Set<string>();

    for (const file of changedFiles) {
        const root = projectRootOf(file);
        const readme = root && nearestReadme(file, root, exists);
        if (readme) paths.add(readme);
    }

    paths.add("CLAUDE.md");

    for (const file of changedFiles) {
        for (const dir of ancestorsOf(file)) {
            const candidate = posix.join(dir, "CLAUDE.md");
            if (exists(candidate)) paths.add(candidate);
        }
    }

    if (touchesRootBehaviour(changedFiles)) paths.add("README.md");

    return [...paths].filter(exists);
};

export interface Document {
    path: string;
    content: string;
}

const SEPARATOR = "\n\n";
const TRUNCATION_MARKER = "\n[truncated to fit the documentation context bound]\n";

const headerOf = (path: string): string => `--- ${path} ---\n`;

/** Shares the budget so short docs go in whole and every long one keeps an equal slice. */
const allowances = (lengths: number[], budget: number): number[] => {
    const allowed = lengths.map(() => 0);
    let remaining = budget;
    let open = lengths.map((length, index) => ({ index, length }));

    while (open.length > 0) {
        const share = Math.floor(remaining / open.length);
        const fitting = open.filter((entry) => entry.length <= share);

        if (fitting.length === 0) {
            for (const entry of open) allowed[entry.index] = share;
            break;
        }

        for (const entry of fitting) {
            allowed[entry.index] = entry.length;
            remaining -= entry.length;
        }

        open = open.filter((entry) => entry.length > share);
    }

    return allowed;
};

export const boundDocumentation = (
    documents: Document[],
    maxCharacters: number,
): { text: string; truncated: number } => {
    const fixed = documents.reduce(
        (total, document) => total + headerOf(document.path).length + TRUNCATION_MARKER.length,
        Math.max(0, documents.length - 1) * SEPARATOR.length,
    );

    const allowed = allowances(
        documents.map((document) => document.content.length),
        Math.max(0, maxCharacters - fixed),
    );

    const truncated = documents.filter(
        (document, index) => document.content.length > (allowed[index] ?? 0),
    ).length;

    const text = documents
        .map((document, index) => {
            const header = headerOf(document.path);
            const allowance = allowed[index] ?? 0;
            if (document.content.length <= allowance) return header + document.content;

            return header + document.content.slice(0, allowance) + TRUNCATION_MARKER;
        })
        .join(SEPARATOR);

    return { text, truncated };
};
