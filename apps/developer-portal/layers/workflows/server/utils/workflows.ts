import { existsSync } from "node:fs";
import { readFile, rm, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { isMap, parseDocument, type Document } from "yaml";
import {
    assembleWorkflows,
    diaryHeader,
    dropPlan,
    PROJECT_ID,
    projectYaml,
    SETTLED_STATES,
    TICKET_SIZES,
    type NewPage,
    type ProjectView,
    type Template,
    type TicketSize,
    type Workflows,
} from "#layers/workflows/shared/workflows.ts";
import type { EditProblem } from "#layers/workflows/shared/types/EditProblem.ts";
import { readWorkflowFiles } from "./workflowFiles.ts";

const workflowsDir = (): string => String(useRuntimeConfig().workflowsDir);

export const loadWorkflows = async (): Promise<Workflows> => {
    const { templates, projects, snapshots } = await readWorkflowFiles(workflowsDir());

    return assembleWorkflows(templates, projects, snapshots);
};

/** The project fields the page edits; the template stays, since its switches and settled blocks belong to it. */
const DETAILS = ["title", "summary", "milestone", "area"] as const;

const isRecord = (value: unknown): value is Record<string, unknown> =>
    value !== null && typeof value === "object" && !Array.isArray(value);

const textOf = (value: unknown): string => (typeof value === "string" ? value.trim() : "");

const refuse = (code: EditProblem["code"], params: EditProblem["params"] = {}): EditProblem => ({
    code,
    params,
});

const switchProblem = (
    template: Template,
    switches: Record<string, unknown>,
): EditProblem | null => {
    for (const [key, on] of Object.entries(switches)) {
        const switchable = [...template.capabilities, ...template.groups].find(
            (candidate) => candidate.id === key,
        );

        if (!switchable?.optional) {
            return refuse("unswitchable", { key, template: template.id });
        }
        if (typeof on !== "boolean") return refuse("badSwitch");
    }

    return null;
};

/** The pages a new project adds, each an extra naming one of the template's page types. */
const readPages = (
    template: Template,
    raw: unknown,
): { pages: NewPage[] } | { problem: EditProblem } => {
    const failed = (...reason: Parameters<typeof refuse>) => ({ problem: refuse(...reason) });

    if (raw === undefined) return { pages: [] };
    if (!Array.isArray(raw)) return failed("badPages");

    const taken = new Set(template.capabilities.map(({ id }) => id));
    const pages: NewPage[] = [];

    for (const entry of raw) {
        const page = isRecord(entry) ? entry : {};
        const [id = "", type = "", title = ""] = ["id", "type", "title"].map((key) =>
            textOf(page[key]),
        );

        if (!title) return failed("noPageTitle");
        if (!PROJECT_ID.test(id)) return failed("badPageId", { id });
        if (taken.has(id)) return failed("pageIdTaken", { id, template: template.id });
        if (!template.types.some((candidate) => candidate.id === type)) {
            return failed("badPageType", { type: type || "(none)", template: template.id });
        }

        taken.add(id);
        pages.push({ id, type, title });
    }

    return { pages };
};

const milestoneProblem = (
    workflows: Workflows,
    id: string,
    milestone: string,
): EditProblem | null => {
    const owner = workflows.projects.find(
        ({ project }) => project.id !== id && project.milestone === milestone,
    );

    return owner ? refuse("milestoneTaken", { milestone, owner: owner.project.id }) : null;
};

/** Opens the project's diary, keeping the one a dropped project of the same id left. */
const startDiary = async (id: string, title: string): Promise<void> => {
    const path = resolve(workflowsDir(), "projects", `${id}.diary.md`);

    if (!existsSync(path)) await writeFile(path, diaryHeader(title), "utf8");
};

const createProject = async (
    edit: Record<string, unknown>,
    id: string,
    path: string,
    workflows: Workflows,
): Promise<EditProblem | null> => {
    if (existsSync(path)) return refuse("exists", { id });

    const [title, templateId, area, milestone, summary] = [
        "title",
        "template",
        "area",
        "milestone",
        "summary",
    ].map((key) => textOf(edit[key]));
    const ticketSize = textOf(edit.ticketSize) || "block";
    const template = workflows.templates.find((candidate) => candidate.id === templateId);

    if (!title) return refuse("noTitle");
    if (!milestone) return refuse("noMilestone");
    if (!template) return refuse("noTemplate", { template: templateId || "(none)" });
    if (!(TICKET_SIZES as readonly string[]).includes(ticketSize)) {
        return refuse("badTicketSize", { size: ticketSize });
    }

    const switches = isRecord(edit.switches) ? edit.switches : {};
    const problem = switchProblem(template, switches) ?? milestoneProblem(workflows, id, milestone);

    if (problem) return problem;

    const read = readPages(template, edit.extras);

    if ("problem" in read) return read.problem;

    const extras = read.pages;

    const project = {
        id,
        title,
        template: template.id,
        area: area ?? "",
        milestone,
        summary: summary ?? "",
        switches: switches as Record<string, boolean>,
        extras,
    };

    try {
        await writeFile(path, projectYaml({ ...project, ticketSize: ticketSize as TicketSize }), {
            encoding: "utf8",
            flag: "wx",
        });
    } catch (error) {
        if ((error as NodeJS.ErrnoException).code === "EEXIST") return refuse("exists", { id });
        throw error;
    }

    await startDiary(id, title);
    return null;
};

/** Applies a settings edit to the parsed project file, or returns why it can't. */
const editSettings = (
    edit: Record<string, unknown>,
    document: Document,
    view: ProjectView,
    workflows: Workflows,
): EditProblem | null => {
    const { id } = view.project;
    const details = Object.fromEntries(DETAILS.map((key) => [key, textOf(edit[key])] as const));

    if (!details.title) return refuse("noTitle");
    if (!details.milestone) return refuse("noMilestone");

    const switches = isRecord(edit.switches) ? edit.switches : {};
    const problem =
        switchProblem(view.template, switches) ??
        milestoneProblem(workflows, id, details.milestone ?? "");

    if (problem) return problem;

    const size = textOf(edit.ticketSize);

    if (!(TICKET_SIZES as readonly string[]).includes(size))
        return refuse("badTicketSize", { size });
    if (size !== view.project.ticketSize && view.tickets.filed > 0) {
        return refuse("sizeFixed");
    }

    for (const [key, value] of Object.entries(details)) document.set(key, value);
    if (Object.keys(switches).length > 0 && !isMap(document.get("switches"))) {
        document.set("switches", document.createNode({}));
    }
    for (const [key, on] of Object.entries(switches)) document.setIn(["switches", key], on);
    if (size !== view.project.ticketSize) document.set("ticketSize", size);

    return null;
};

/** Settles a block that has no ticket, or with no `status` takes its settlement back. */
const editSettle = (
    edit: Record<string, unknown>,
    document: Document,
    view: ProjectView,
): EditProblem | null => {
    const block = textOf(edit.block);
    const capability = view.capabilities.find(({ id }) => id === block);

    if (!capability?.enabled) return refuse("blockOff", { block });
    if (capability.issues.some(({ reason }) => reason !== "not_planned")) {
        return refuse("blockHasTickets", { title: capability.title });
    }

    if (edit.status === null) {
        document.deleteIn(["settled", block]);
        const settled = document.get("settled");
        if (isMap(settled) && settled.items.length === 0) document.delete("settled");
        return null;
    }

    const status = textOf(edit.status);
    const note = textOf(edit.note);

    if (!(SETTLED_STATES as readonly string[]).includes(status)) {
        return refuse("badSettledState", { status, states: SETTLED_STATES.join(", ") });
    }
    if (!note) return refuse("noNote");

    if (!isMap(document.get("settled"))) document.set("settled", document.createNode({}));
    const on = new Date().toISOString().slice(0, 10);
    document.setIn(["settled", block], document.createNode({ status, on, note }));

    return null;
};

/**
 * One edit to a project file through the YAML document model, so the comments and layout a person
 * wrote survive the round trip. Returns a problem, or null once the file is written.
 */
export const applyEdit = async (body: unknown): Promise<EditProblem | null> => {
    const edit = body !== null && typeof body === "object" ? (body as Record<string, unknown>) : {};
    const id = textOf(edit.project);

    if (!PROJECT_ID.test(id)) return refuse("badProjectId", { id });

    const path = resolve(workflowsDir(), "projects", `${id}.yaml`);
    const workflows = await loadWorkflows();

    if (edit.action === "create") return createProject(edit, id, path, workflows);
    if (!existsSync(path)) return refuse("missing", { id });

    if (edit.action === "delete") {
        const synced = workflows.projects.find(({ project }) => project.id === id)?.snapshot;
        const open = dropPlan(synced?.issues ?? []).close.length;

        if (open > 0) return refuse("openTickets", { id, open });

        await rm(path);
        await rm(resolve(workflowsDir(), "projects", `${id}.snapshot.json`), { force: true });
        return null;
    }

    const view = workflows.projects.find(({ project }) => project.id === id);

    if (!view) return refuse("orphaned", { id });

    const document = parseDocument(await readFile(path, "utf8"));

    if (document.errors.length > 0) return refuse("unparsable", { id });

    let problem: EditProblem | null;

    if (edit.action === "settings") problem = editSettings(edit, document, view, workflows);
    else if (edit.action === "settle") problem = editSettle(edit, document, view);
    else return refuse("badAction", { action: String(edit.action) });

    if (problem) return problem;

    await writeFile(path, document.toString({ lineWidth: 0 }), "utf8");
    return null;
};
