import { parse } from "shell-quote";
export type Kind = "command" | "hook" | "workflow" | "skill";

export interface Capability {
    kind: Kind;
    invocation: string;
    source: string;
    token: string;
}

/** Omit commands already exposed by the root so the map stays focused on project-specific capabilities. */
const STANDARD_TARGETS = new Set([
    "lint",
    "typecheck",
    "test",
    "test:dev",
    "test:coverage",
    "build",
]);

export interface ProjectScripts {
    root: string;
    name: string;
    scripts: string[];
    /** Scripts the package's other scripts call, such as a shared runner; none is a capability. */
    helpers: string[];
}

/** The script names a command line runs through `pnpm`, skipping the flags between. */
const pnpmScriptsIn = (body: string): Set<string> => {
    const words = parse(body).map((token) => (typeof token === "string" ? token : ""));
    const scripts = new Set<string>();

    words.forEach((word, index) => {
        if (word !== "pnpm") return;

        const script = words.slice(index + 1).find((next) => !next.startsWith("-"));
        if (script) scripts.add(script);
    });

    return scripts;
};

/** The scripts another script of the same package runs through `pnpm`, flags allowed between. */
export const helperScripts = (scripts: Record<string, string>): string[] =>
    Object.keys(scripts).filter((name) =>
        Object.entries(scripts).some(
            ([other, body]) => other !== name && pnpmScriptsIn(body).has(name),
        ),
    );

export const rootCommands = (scripts: string[]): Capability[] =>
    scripts.map((script) => ({
        kind: "command" as const,
        invocation: `pnpm ${script}`,
        source: "package.json",
        token: script,
    }));

export const projectCommands = (projects: ProjectScripts[], rootScripts: string[]): Capability[] =>
    projects.flatMap(({ root, name, scripts, helpers }) =>
        scripts
            .filter(
                (script) =>
                    !STANDARD_TARGETS.has(script) &&
                    !rootScripts.includes(script) &&
                    !helpers.includes(script),
            )
            .map((script) => ({
                kind: "command" as const,
                invocation: `pnpm exec nx ${script} ${name}`,
                source: `${root}/package.json`,
                token: script,
            })),
    );

export const hooks = (names: string[]): Capability[] =>
    names.map((name) => ({
        kind: "hook" as const,
        invocation: name,
        source: `.husky/${name}`,
        token: name,
    }));

export const workflows = (files: { file: string; name: string }[]): Capability[] =>
    files.map(({ file, name }) => ({
        kind: "workflow" as const,
        invocation: name,
        source: `.github/workflows/${file}`,
        token: file,
    }));

export const skills = (found: { source: string; name: string }[]): Capability[] =>
    found.map(({ source, name }) => ({
        kind: "skill" as const,
        invocation: `/${name}`,
        source,
        token: name,
    }));

/** Match a token without accepting a longer name on either side, such as `test:coverage` for `coverage`. */
export const mentions = (text: string, token: string): boolean => {
    const escaped = token.replace(/[.*+?^${}()|[\]\\]/g, String.raw`\$&`);

    return new RegExp(String.raw`(?<![\w:-])${escaped}(?![\w:-])`).test(text);
};

const sharedPrefix = (a: string, b: string): number => {
    const left = a.split("/");
    const right = b.split("/");
    let shared = 0;
    while (shared < left.length && shared < right.length && left[shared] === right[shared])
        shared++;

    return shared;
};

/** Prefer human-facing docs before proximity so skills do not cite one another as explanations. */
const audience = (path: string): number => {
    const name = path.split("/").pop();
    if (name === "README.md") return 0;
    if (name === "CLAUDE.md") return 2;
    if (name === "SKILL.md") return 3;

    return 1;
};

export interface Doc {
    path: string;
    text: string;
}

const SKILL_INDEX = "CLAUDE.md";

/** Skills cite the CLAUDE.md table; everything else ranks by audience, then nearness. */
export const documentedBy = (
    { kind, source, token }: Capability,
    docs: Doc[],
): string | undefined => {
    if (
        kind === "skill" &&
        docs.some((doc) => doc.path === SKILL_INDEX && mentions(doc.text, token))
    ) {
        return SKILL_INDEX;
    }

    return docs
        .filter((doc) => doc.path !== source && mentions(doc.text, token))
        .sort(
            (a, b) =>
                audience(a.path) - audience(b.path) ||
                sharedPrefix(b.path, source) - sharedPrefix(a.path, source) ||
                a.path.split("/").length - b.path.split("/").length ||
                a.path.localeCompare(b.path),
        )
        .at(0)?.path;
};
