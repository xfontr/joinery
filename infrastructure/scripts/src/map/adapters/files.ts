import {
    existsSync,
    readdirSync,
    readFileSync,
    statSync,
    writeFileSync,
    type Dirent,
} from "node:fs";
import { parse } from "yaml";
import { at, git, repoRoot } from "../../shared/adapters/git.ts";
import { frontmatterOf } from "../../shared/domain/frontmatter.ts";
import { PROJECT_ROOTS } from "../../shared/domain/layout.ts";
import { helperScripts, type Doc, type ProjectScripts } from "../domain/capabilities.ts";
import { BOUNDARIES_PATH, type ProjectManifest } from "../domain/readme.ts";

const read = (path: string): string => readFileSync(path, "utf8");

const readJson = (path: string): Record<string, unknown> =>
    JSON.parse(read(path)) as Record<string, unknown>;

const scriptNames = (pkg: Record<string, unknown>): string[] => Object.keys(pkg.scripts ?? {});

const entriesIn = (path: string, keep: (entry: Dirent) => boolean): string[] => {
    try {
        return readdirSync(path, { withFileTypes: true })
            .filter(keep)
            .map((entry) => entry.name);
    } catch {
        return [];
    }
};

const dirsIn = (path: string): string[] => entriesIn(path, (entry) => entry.isDirectory());

const filesIn = (path: string): string[] => entriesIn(path, (entry) => entry.isFile());

const nameOf = (fields: Record<string, unknown>): string | undefined =>
    typeof fields.name === "string" ? fields.name : undefined;

export const rootScripts = (): string[] => scriptNames(readJson(at("package.json")));

type ScriptedManifest = ProjectManifest & { scripts: string[] };

const readManifest = (top: string, dir: string): ScriptedManifest | undefined => {
    try {
        const pkg = readJson(at(top, dir, "package.json"));
        const nx = (pkg.nx ?? {}) as { tags?: string[] };

        return {
            root: `${top}/${dir}`,
            name: String(pkg.name),
            description: typeof pkg.description === "string" ? pkg.description : "",
            tags: nx.tags ?? [],
            scripts: scriptNames(pkg),
        };
    } catch {
        return undefined;
    }
};

export const projectManifests = (): ScriptedManifest[] => {
    const manifests: ScriptedManifest[] = [];

    for (const top of PROJECT_ROOTS) {
        for (const dir of dirsIn(at(top))) {
            const manifest = readManifest(top, dir);

            if (manifest) manifests.push(manifest);
        }
    }

    return manifests;
};

export const projectScripts = (): ProjectScripts[] =>
    projectManifests().map(({ root, name, scripts }) => ({
        root,
        name,
        scripts,
        helpers: helperScripts(
            (readJson(at(root, "package.json")).scripts ?? {}) as Record<string, string>,
        ),
    }));

export const hookNames = (): string[] =>
    filesIn(at(".husky")).filter((name) => !name.startsWith("_"));

export const workflowFiles = (): { file: string; name: string }[] =>
    filesIn(at(".github", "workflows"))
        .filter((file) => file.endsWith(".yml") || file.endsWith(".yaml"))
        .map((file) => ({
            file,
            name:
                nameOf(parse(read(at(".github", "workflows", file))) as Record<string, unknown>) ??
                file,
        }));

const skillsUnder = (dir: string): { source: string; name: string }[] =>
    dirsIn(at(dir))
        .map((skill) => `${dir}/${skill}/SKILL.md`)
        .filter((source) => {
            try {
                statSync(at(source));
                return true;
            } catch {
                return false;
            }
        })
        .map((source) => ({
            source,
            name: nameOf(frontmatterOf(read(at(source)), source)) ?? source,
        }));

export const skillFiles = (): { source: string; name: string }[] => skillsUnder(".claude/skills");

// What git tracks or would add, so an ignored scratch file can't make the local map differ from CI's
const markdownFiles = (): string[] =>
    git("-C", repoRoot(), "ls-files", "-co", "--exclude-standard", "*.md")
        .split("\n")
        .filter((path) => path && existsSync(at(path)));

export const MAP_PATH = "docs/FEATURES.md";

const TRANSLATION = /(?:^|\/)README\.[a-z]{2}(?:-[A-Z]{2})?\.md$/;

/** Three deliberate exclusions from the markdown scan — see ./README.md#picking-the-doc. */
export const docs = (): Doc[] =>
    markdownFiles()
        .filter(
            (path) =>
                !path.endsWith("CHANGELOG.md") && path !== MAP_PATH && !TRANSLATION.test(path),
        )
        .map((path) => ({ path, text: read(at(path)) }));

export const readMap = (): string => {
    try {
        return read(at(MAP_PATH));
    } catch {
        return "";
    }
};

export const writeMap = (markdown: string): void => writeFileSync(at(MAP_PATH), markdown);

export const readBoundaries = (): string => read(at(BOUNDARIES_PATH));

export const readDoc = (path: string): string => read(at(path));

export const writeDoc = (path: string, markdown: string): void => writeFileSync(at(path), markdown);
