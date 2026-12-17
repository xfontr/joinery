import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { diaryHeader } from "#layers/workflows/shared/workflows.ts";
import { applyEdit, loadWorkflows } from "./workflows.ts";

const TEMPLATE = `id: site
title: Site
stages:
  - id: build
    title: Build
groups:
  - id: posts
    title: Posts
    optional: true
    default: true
capabilities:
  - id: comments
    stage: build
    group: posts
    title: Comments
    optional: true
types:
  - id: custom-page
    stage: build
    title: Custom page
    complexity: 5
`;

const PROJECT = `# Kept: a person wrote this.
id: blog
title: Blog
template: site
milestone: Blog
switches:
  comments: false # opted out for now
`;

let dir = "";

beforeEach(async () => {
    dir = await mkdtemp(join(tmpdir(), "workflows-"));
    await mkdir(join(dir, "templates"));
    await mkdir(join(dir, "projects"));
    await writeFile(join(dir, "templates", "site.yaml"), TEMPLATE);
    await writeFile(join(dir, "projects", "blog.yaml"), PROJECT);
    vi.stubGlobal("useRuntimeConfig", () => ({ workflowsDir: dir }));
});

afterEach(async () => {
    vi.unstubAllGlobals();
    await rm(dir, { recursive: true, force: true });
});

const projectFile = () => readFile(join(dir, "projects", "blog.yaml"), "utf8");

/** The settings page sends every field at once, as saved unless overridden. */
const settings = (overrides: Record<string, unknown> = {}) => ({
    action: "settings",
    project: "blog",
    title: "Blog",
    summary: "",
    milestone: "Blog",
    area: "",
    switches: {},
    ticketSize: "block",
    ...overrides,
});

describe("applyEdit", () => {
    it("flips a switch without losing the comments a person wrote", async () => {
        await expect(applyEdit(settings({ switches: { comments: true } }))).resolves.toBeNull();

        const written = await projectFile();
        expect(written).toContain("# Kept: a person wrote this.");
        expect(written).toContain("comments: true # opted out for now");
    });

    it("switches a whole group off with one line beside the capabilities' own switches", async () => {
        await expect(applyEdit(settings({ switches: { posts: false } }))).resolves.toBeNull();

        expect(await projectFile()).toContain("posts: false");
        expect(await projectFile()).toContain("comments: false # opted out for now");
    });

    it.each(["create", "settings", "delete"])(
        "refuses a %s on an id that could climb out of the projects directory",
        async (action) => {
            await expect(
                applyEdit(settings({ action, project: "../templates/site", template: "site" })),
            ).resolves.toMatch(/kebab-case/);
            expect(await readFile(join(dir, "templates", "site.yaml"), "utf8")).toBe(TEMPLATE);
        },
    );

    it("keeps a long line whole instead of folding it at 80 columns", async () => {
        const note = `note: ${"a long sentence a person wrote ".repeat(4).trim()}`;
        await writeFile(join(dir, "projects", "blog.yaml"), `${PROJECT}${note}\n`);

        await expect(applyEdit(settings({ title: "Blog two" }))).resolves.toBeNull();
        expect(await projectFile()).toContain(note);
    });

    it("switches a feature on in a file whose switches block is empty", async () => {
        await writeFile(
            join(dir, "projects", "blog.yaml"),
            PROJECT.replace("  comments: false # opted out for now\n", ""),
        );

        await expect(applyEdit(settings({ switches: { comments: true } }))).resolves.toBeNull();
        expect(await projectFile()).toContain("comments: true");
    });

    it("refuses to create over an existing project", async () => {
        await expect(
            applyEdit({
                action: "create",
                project: "blog",
                title: "Blog",
                template: "site",
                area: "",
                milestone: "Blog",
            }),
        ).resolves.toBe("blog already exists");
        expect(await projectFile()).toBe(PROJECT);
    });

    it("creates a project the loader accepts without a single problem", async () => {
        await applyEdit({
            action: "create",
            project: "shop",
            title: "Shop",
            template: "site",
            area: "app:shop",
            milestone: "Shop",
        });

        const { projects, problems } = await loadWorkflows();

        expect(problems).toEqual([]);
        expect(projects.map(({ project }) => project.id)).toEqual(["blog", "shop"]);
    });

    it("refuses a project with no template, which the page would then drop from view", async () => {
        await expect(
            applyEdit({
                action: "create",
                project: "shop",
                title: "Shop",
                template: "",
                area: "",
                milestone: "Shop",
            }),
        ).resolves.toBe("`(none)` names no template");
    });

    it.each([
        [{ action: "create" }, "`` isn't a kebab-case project id"],
        [null, "`` isn't a kebab-case project id"],
        [
            settings({ switches: { nope: true } }),
            "`nope` isn't an optional capability or group of site",
        ],
        [
            { action: "gate", project: "blog", stage: "build", approvedOn: "2026-11-09" },
            "`gate` isn't an edit",
        ],
        [{ action: "rename", project: "blog" }, "`rename` isn't an edit"],
        [settings({ title: "" }), "a project needs a title"],
        [settings({ milestone: "" }), "a project needs a milestone"],
        [settings({ project: "gone" }), "gone doesn't exist"],
        [{ action: "delete", project: "gone" }, "gone doesn't exist"],
        [
            {
                action: "create",
                project: "other",
                title: "Other",
                template: "site",
                milestone: "",
            },
            "a project needs a milestone",
        ],
        [
            {
                action: "create",
                project: "other",
                title: "Other",
                template: "site",
                milestone: "Blog",
            },
            "`Blog` is already blog's milestone",
        ],
        [settings({ ticketSize: "huge" }), "`huge` isn't a ticket size"],
    ])("refuses %j before writing anything", async (body, problem) => {
        await expect(applyEdit(body)).resolves.toBe(problem);
        expect(await projectFile()).toBe(PROJECT);
    });
});

describe("applyEdit create", () => {
    it("writes the features and ticket size chosen in the wizard into the new file", async () => {
        await expect(
            applyEdit({
                action: "create",
                project: "shop",
                title: "Shop",
                template: "site",
                area: "app:shop",
                milestone: "Shop",
                summary: "A small shop.",
                switches: { posts: false },
                ticketSize: "fast",
            }),
        ).resolves.toBeNull();

        const { projects, problems } = await loadWorkflows();
        const shop = projects.find(({ project }) => project.id === "shop")?.project;

        expect(problems).toEqual([]);
        expect(shop).toMatchObject({
            summary: "A small shop.",
            switches: { posts: false },
            ticketSize: "fast",
        });
    });

    it("writes each page as an extra that takes its type's estimate", async () => {
        await expect(
            applyEdit({
                action: "create",
                project: "shop",
                title: "Shop",
                template: "site",
                milestone: "Shop",
                extras: [{ id: "services-page", type: "custom-page", title: "Services" }],
            }),
        ).resolves.toBeNull();

        const { projects, problems } = await loadWorkflows();
        const shop = projects.find(({ project }) => project.id === "shop")?.project;

        expect(problems).toEqual([]);
        expect(shop?.extras).toMatchObject([{ id: "services-page", complexity: 5 }]);
    });

    it("opens a diary beside the new project, so its run is written down from the start", async () => {
        const create = { action: "create", project: "shop", title: "Shop", template: "site" };

        await expect(applyEdit({ ...create, milestone: "Shop" })).resolves.toBeNull();

        const diary = await readFile(join(dir, "projects", "shop.diary.md"), "utf8");
        expect(diary).toBe(diaryHeader("Shop"));
    });

    it("keeps the diary a dropped project of the same id left, instead of erasing it", async () => {
        const kept = "- 2026-01-01 10:00 · stop · Dropped\n";
        await writeFile(join(dir, "projects", "shop.diary.md"), kept);

        await expect(
            applyEdit({
                action: "create",
                project: "shop",
                title: "Shop",
                template: "site",
                milestone: "Shop",
            }),
        ).resolves.toBeNull();

        const diary = await readFile(join(dir, "projects", "shop.diary.md"), "utf8");
        expect(diary).toBe(kept);
    });

    it.each([
        [
            [{ id: "services-page", type: "nope", title: "Services" }],
            "`nope` isn't a page type of site",
        ],
        [
            [{ id: "comments", type: "custom-page", title: "Comments" }],
            "`comments` is already taken in site",
        ],
        [
            [
                { id: "a-page", type: "custom-page", title: "A" },
                { id: "a-page", type: "custom-page", title: "A" },
            ],
            "`a-page` is already taken in site",
        ],
        [[{ id: "a-page", type: "custom-page", title: "" }], "a page needs a title"],
    ])(
        "refuses pages %j instead of writing a file the loader would flag",
        async (extras, problem) => {
            await expect(
                applyEdit({
                    action: "create",
                    project: "shop",
                    title: "Shop",
                    template: "site",
                    milestone: "Shop",
                    extras,
                }),
            ).resolves.toBe(problem);
        },
    );

    it("refuses a switch on a block the template doesn't let a project turn off", async () => {
        await expect(
            applyEdit({
                action: "create",
                project: "shop",
                title: "Shop",
                template: "site",
                milestone: "Shop",
                switches: { nope: true },
            }),
        ).resolves.toBe("`nope` isn't an optional capability or group of site");
    });
});

describe("applyEdit settings and delete", () => {
    it("rewrites the details without losing the comments a person wrote", async () => {
        await expect(
            applyEdit(
                settings({
                    title: "Harbour Notes",
                    summary: "A sailing blog.",
                    milestone: "Harbour",
                    area: "app:harbour",
                }),
            ),
        ).resolves.toBeNull();

        const written = await projectFile();
        expect(written).toContain("# Kept: a person wrote this.");
        expect(written).toContain("title: Harbour Notes");
        expect(written).toContain("milestone: Harbour");
        expect(written).toContain("template: site");
    });

    it("deletes the project file and its snapshot, and nothing else", async () => {
        const snapshot = join(dir, "projects", "blog.snapshot.json");
        await writeFile(snapshot, "{}");

        await expect(applyEdit({ action: "delete", project: "blog" })).resolves.toBeNull();

        await expect(readFile(join(dir, "projects", "blog.yaml"))).rejects.toThrow();
        await expect(readFile(snapshot)).rejects.toThrow();
        await expect(readFile(join(dir, "templates", "site.yaml"), "utf8")).resolves.toBe(TEMPLATE);
    });

    it("refuses to delete while a ticket nobody started is still open, which would orphan it", async () => {
        const issue = { number: 7, title: "Stray", url: "", state: "open", reason: null, caps: [] };
        await writeFile(
            join(dir, "projects", "blog.snapshot.json"),
            JSON.stringify({
                syncedAt: "2026-11-09T00:00:00Z",
                milestone: "Blog",
                issues: [issue],
            }),
        );

        await expect(applyEdit({ action: "delete", project: "blog" })).resolves.toBe(
            "blog has 1 open tickets; run `pnpm workflow:drop blog` first",
        );
        await expect(readFile(join(dir, "projects", "blog.yaml"))).resolves.toBeDefined();
    });

    it("deletes a project whose template is gone, so a broken file can still be cleared", async () => {
        await writeFile(join(dir, "projects", "blog.yaml"), PROJECT.replace("site", "missing"));

        await expect(applyEdit({ action: "delete", project: "blog" })).resolves.toBeNull();
    });
});

describe("loadWorkflows", () => {
    it("lays the synced snapshot over the project, so its tickets show", async () => {
        await writeFile(
            join(dir, "projects", "blog.snapshot.json"),
            JSON.stringify({
                syncedAt: "2026-11-09T00:00:00Z",
                milestone: "Blog",
                issues: [
                    {
                        number: 7,
                        title: "Stray",
                        url: "",
                        state: "open",
                        reason: null,
                        caps: [],
                        closedAt: null,
                    },
                ],
            }),
        );

        const { projects, problems } = await loadWorkflows();

        expect(problems).toEqual([]);
        expect(projects[0]?.syncedAt).toBe("2026-11-09T00:00:00Z");
        expect(projects[0]?.snapshot?.issues.map(({ number }) => number)).toEqual([7]);
    });

    it("reports a snapshot that isn't JSON instead of blanking every project", async () => {
        await writeFile(join(dir, "projects", "blog.snapshot.json"), "{ half");

        const { projects, problems } = await loadWorkflows();

        expect(projects.map(({ project }) => project.id)).toEqual(["blog"]);
        expect(problems.map(({ file }) => file)).toEqual(["projects/blog.snapshot.json"]);
    });
});

describe("applyEdit ticket size", () => {
    it("writes the size without losing the comments a person wrote", async () => {
        await expect(applyEdit(settings({ ticketSize: "supervised" }))).resolves.toBeNull();

        const written = await projectFile();
        expect(written).toContain("# Kept: a person wrote this.");
        expect(written).toContain("ticketSize: supervised");
    });

    it.each([
        ["an unlabelled ticket doesn't lock the size", [], "supervised", null],
        [
            "a labelled ticket locks the size",
            ["comments"],
            "supervised",
            "the ticket size is fixed once a ticket is filed",
        ],
        ["a locked size still lets the rest be saved", ["comments"], "block", null],
    ])("%s", async (_case, caps, ticketSize, problem) => {
        const issue = {
            number: 7,
            title: "One",
            url: "",
            state: "open",
            reason: null,
            closedAt: null,
        };
        await writeFile(
            join(dir, "projects", "blog.snapshot.json"),
            JSON.stringify({
                syncedAt: "2026-11-09T00:00:00Z",
                milestone: "Blog",
                issues: [{ ...issue, caps }],
            }),
        );

        await expect(applyEdit(settings({ title: "Renamed", ticketSize }))).resolves.toBe(problem);
    });

    it("leaves the size out of the file while it stays the default", async () => {
        await expect(applyEdit(settings())).resolves.toBeNull();
        expect(await projectFile()).not.toContain("ticketSize");
    });
});

describe("applyEdit settle", () => {
    const settle = (overrides: Record<string, unknown> = {}) => ({
        action: "settle",
        project: "blog",
        block: "comments",
        status: "done",
        note: "Decided in the kickoff call.",
        ...overrides,
    });

    beforeEach(async () => {
        await writeFile(
            join(dir, "projects", "blog.yaml"),
            PROJECT.replace("comments: false", "comments: true"),
        );
    });

    it("stamps today's date, so the replay counts the block from the day it was settled", async () => {
        await expect(applyEdit(settle())).resolves.toBeNull();

        const today = new Date().toISOString().slice(0, 10);
        const { projects } = await loadWorkflows();

        expect(projects[0]?.project.settled.comments).toEqual({
            status: "done",
            on: today,
            note: "Decided in the kickoff call.",
        });
        expect(await projectFile()).toContain("# Kept: a person wrote this.");
    });

    it("takes a settlement back without leaving an empty `settled` behind", async () => {
        await applyEdit(settle());
        await expect(applyEdit(settle({ status: null }))).resolves.toBeNull();

        expect(await projectFile()).not.toContain("settled");
    });

    it.each([
        [{ note: " " }, "a settled block needs a note saying why"],
        [{ status: "approved" }, "`approved` isn't one of done, skipped"],
        [{ block: "search" }, "`search` isn't a block this project has on"],
    ])(
        "refuses %j instead of writing a settlement the page can't explain",
        async (body, problem) => {
            await expect(applyEdit(settle(body))).resolves.toBe(problem);
        },
    );

    it("refuses a block with a ticket, which only closing the ticket finishes", async () => {
        await writeFile(
            join(dir, "projects", "blog.snapshot.json"),
            JSON.stringify({
                syncedAt: "2026-11-09T00:00:00Z",
                milestone: "Blog",
                issues: [
                    {
                        number: 8,
                        title: "Comments",
                        url: "",
                        state: "open",
                        reason: null,
                        caps: ["comments"],
                        closedAt: null,
                    },
                ],
            }),
        );

        await expect(applyEdit(settle())).resolves.toBe(
            "Comments has tickets, so it is finished by closing them on GitHub",
        );
    });
});
