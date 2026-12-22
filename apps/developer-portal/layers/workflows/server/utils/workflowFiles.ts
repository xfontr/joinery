import { readdir, readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { parse } from "yaml";
import { ifMissing } from "#layers/snapshot/server/utils/files.ts";
import type { ParsedFile } from "#layers/workflows/shared/workflows.ts";

interface WorkflowFiles {
    templates: ParsedFile[];
    projects: ParsedFile[];
    /** Keyed by project id; a project that was never synced has no entry. */
    snapshots: Record<string, ParsedFile>;
}

const SNAPSHOT_SUFFIX = ".snapshot.json";

const namesIn = async (dir: string): Promise<string[]> =>
    (await readdir(dir).catch(ifMissing<string[]>([]))).sort((a, b) => a.localeCompare(b));

const parseFile = async (
    dir: string,
    file: string,
    parser: (text: string) => unknown,
): Promise<ParsedFile> => {
    try {
        return { file, ok: true, value: parser(await readFile(resolve(dir, file), "utf8")) };
    } catch (cause) {
        return { file, ok: false, error: cause instanceof Error ? cause.message : "unreadable" };
    }
};

/**
 * Every file under `data/workflows`, parsed but not yet checked. Node-only and free of Nitro
 * globals, because the server route and the `tools/` invariant pass both read through it.
 */
export const readWorkflowFiles = async (dir: string): Promise<WorkflowFiles> => {
    const templatesDir = resolve(dir, "templates");
    const projectsDir = resolve(dir, "projects");

    const [templateNames, projectNames] = await Promise.all([
        namesIn(templatesDir),
        namesIn(projectsDir),
    ]);

    const yamlIn = (names: string[]) => names.filter((name) => name.endsWith(".yaml"));
    const snapshotNames = projectNames.filter((name) => name.endsWith(SNAPSHOT_SUFFIX));

    const templateReads = Promise.all(
        yamlIn(templateNames).map((file) => parseFile(templatesDir, file, parse)),
    );

    const projectReads = Promise.all(
        yamlIn(projectNames).map((file) => parseFile(projectsDir, file, parse)),
    );

    const snapshotReads = Promise.all(
        snapshotNames.map((file) => parseFile(projectsDir, file, JSON.parse)),
    );

    const [templates, projects, snapshots] = await Promise.all([
        templateReads,
        projectReads,
        snapshotReads,
    ]);

    return {
        templates,
        projects,
        snapshots: Object.fromEntries(
            snapshots.map((parsed) => [parsed.file.slice(0, -SNAPSHOT_SUFFIX.length), parsed]),
        ),
    };
};
