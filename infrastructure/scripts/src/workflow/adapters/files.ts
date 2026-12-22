import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { parse } from "yaml";
import { at } from "../../shared/adapters/git.ts";
import { ExpectedError, unlessMissing } from "../../shared/errors.ts";
import { readMap, type WorkflowMap } from "../domain/filing.ts";
import type { Snapshot } from "../domain/snapshot.ts";

const PROJECTS_DIR = "data/workflows/projects";

export const projectIds = (): string[] =>
    existsSync(at(PROJECTS_DIR))
        ? readdirSync(at(PROJECTS_DIR))
              .filter((file) => file.endsWith(".yaml"))
              .map((file) => file.replace(/\.yaml$/, ""))
              .sort((a, b) => a.localeCompare(b))
        : [];

/** The parsed project file, null when it doesn't exist; a YAML error throws with its line. */
export const readProject = (id: string): unknown => {
    const path = at(PROJECTS_DIR, `${id}.yaml`);

    return existsSync(path) ? (parse(readFileSync(path, "utf8")) as unknown) : null;
};

export const snapshotPath = (id: string): string => `${PROJECTS_DIR}/${id}.snapshot.json`;

export const readSnapshot = (id: string): Snapshot | null => {
    const text = unlessMissing(() => readFileSync(at(snapshotPath(id)), "utf8"), null);

    return text === null ? null : (JSON.parse(text) as Snapshot);
};

export const writeSnapshot = (id: string, snapshot: Snapshot): void =>
    writeFileSync(at(snapshotPath(id)), `${JSON.stringify(snapshot, null, 4)}\n`, "utf8");

const TEMPLATES_DIR = "data/workflows/templates";

/** The parsed template file, null when it doesn't exist. */
const readTemplate = (id: string): unknown => {
    const path = at(TEMPLATES_DIR, `${id}.yaml`);

    return existsSync(path) ? (parse(readFileSync(path, "utf8")) as unknown) : null;
};

/** The project's map, from its file and the template it names. */
export const projectMap = (id: string): WorkflowMap => {
    const project = readProject(id);
    const templateId = (project as { template?: unknown } | null)?.template;
    const template = typeof templateId === "string" ? readTemplate(templateId) : null;

    if (!template) throw new ExpectedError(`${id}.yaml names no template that exists.`);

    return readMap(template, project);
};

/** The one project id a command was given, checked against the project files. */
export const oneProject = (positionals: string[]): string => {
    const known = projectIds();
    const [id] = positionals;

    if (!id || positionals.length > 1) {
        throw new ExpectedError(`Name one project: ${known.join(", ") || "(none yet)"}.`);
    }

    if (!known.includes(id)) {
        throw new ExpectedError(`No project file for ${id}. Known: ${known.join(", ")}.`);
    }

    return id;
};
