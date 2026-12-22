import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { mkdir, readdir, readFile, rm } from "node:fs/promises";
import { dirname, join } from "node:path";
import { isMainThread } from "node:worker_threads";
import * as v from "valibot";
import writeFileAtomic from "write-file-atomic";
import type { BaseMeta } from "../../shared/types/BaseMeta.ts";
import type { Changeset } from "../../shared/types/Changeset.ts";
import type { Item } from "../../shared/types/Item.ts";
import type { ItemKey } from "../../shared/types/ItemKey.ts";
import type { ItemState } from "../../shared/types/ItemState.ts";
import type { Proposal } from "../../shared/types/Proposal.ts";
import type { RunReport } from "../../shared/types/RunReport.ts";
import type { Settings } from "../../shared/types/Settings.ts";
import type { Snapshot } from "../../shared/types/Snapshot.ts";
import { DEFAULT_SETTINGS } from "../../shared/constants.ts";
import { parseKey } from "../utils/itemKey.ts";
import { Refusal } from "../../shared/refusal.ts";

const sortKeys = (value: unknown): unknown => {
    if (Array.isArray(value)) return value.map(sortKeys);
    if (value === null || typeof value !== "object") return value;

    return Object.fromEntries(
        Object.entries(value)
            .filter(([, entry]) => entry !== undefined)
            .sort(([a], [b]) => a.localeCompare(b))
            .map(([key, entry]) => [key, sortKeys(entry)]),
    );
};

/** Stable formatting, so the store diffs cleanly when it is a git repo. */
export const stableJson = (value: unknown): string =>
    `${JSON.stringify(sortKeys(value), null, 2)}\n`;

const isMissing = (error: unknown): boolean =>
    (error as NodeJS.ErrnoException | null)?.code === "ENOENT";

/** A `.catch` handler: a missing path reads as `fallback`, and any other failure still throws. */
const ifMissing =
    <T>(fallback: T) =>
    (error: unknown): T => {
        if (isMissing(error)) return fallback;
        throw error;
    };

const readText = (path: string): Promise<string | null> =>
    readFile(path, "utf8").catch(ifMissing(null));

const readJson = async <T>(path: string): Promise<T | null> => {
    const text = await readText(path);

    if (text === null) return null;

    try {
        return JSON.parse(text) as T;
    } catch {
        throw new Refusal(`${path} is not valid JSON; fix or delete it.`);
    }
};

const write = async (path: string, text: string): Promise<void> => {
    await mkdir(dirname(path), { recursive: true });
    await writeFileAtomic(path, text, "utf8");
};

// Claude writes these by hand, and `object` drops a stray `content` that would replace the HTML
const PROPOSAL_META = v.object({
    title: v.optional(v.string()),
    excerpt: v.optional(v.string()),
    reviewRequested: v.optional(v.string()),
});

// Ids and keys arrive as route params, so anything else could walk out of the store.
const CHANGESET_ID = /^[\w-]+$/;

type Folder = "base" | "proposed" | "state";

const changesetDir = (root: string, id: string) => {
    if (!CHANGESET_ID.test(id)) throw new Refusal(`"${id}" is not a changeset id.`);

    return join(root, "changesets", id);
};

const itemFile = (root: string, id: string, at: { kind: Folder; key: ItemKey; ext: string }) => {
    if (!parseKey(at.key)) throw new Refusal(`"${at.key}" is not a <posts|pages>-<id> key.`);

    return join(changesetDir(root, id), at.kind, `${at.key}.${at.ext}`);
};

const readProposal = async (root: string, id: string, key: ItemKey): Promise<Proposal | null> => {
    const content = await readText(itemFile(root, id, { kind: "proposed", key, ext: "html" }));

    if (content === null) return null;

    const path = itemFile(root, id, { kind: "proposed", key, ext: "json" });
    const meta = v.safeParse(PROPOSAL_META, (await readJson<unknown>(path)) ?? {});

    if (!meta.success) throw new Refusal(`${path}: ${v.summarize(meta.issues)}`);

    return { ...meta.output, content };
};

const readItem = async (root: string, id: string, key: ItemKey): Promise<Item | undefined> => {
    const content = await readText(itemFile(root, id, { kind: "base", key, ext: "html" }));
    const meta = await readJson<BaseMeta>(itemFile(root, id, { kind: "base", key, ext: "json" }));

    if (content === null || meta === null) return undefined;

    const state = await readJson<ItemState>(
        itemFile(root, id, { kind: "state", key, ext: "json" }),
    );

    return {
        key,
        base: { ...meta, content },
        proposal: await readProposal(root, id, key),
        state: state ?? { level: "unreviewed" },
    };
};

/** Every item with a proposal or a recorded state; keys Claude left unchanged are skipped. */
const readItems = async (root: string, id: string): Promise<Item[]> => {
    const names = async (kind: "proposed" | "state") =>
        (await readdir(join(changesetDir(root, id), kind)).catch(ifMissing<string[]>([]))).filter(
            (name) => name.endsWith(kind === "proposed" ? ".html" : ".json"),
        );

    const keys = new Set(
        [...(await names("proposed")), ...(await names("state"))].map(
            (name) => name.replace(/\.(?:html|json)$/, "") as ItemKey,
        ),
    );

    const items = await Promise.all(
        [...keys].sort((a, b) => a.localeCompare(b)).map((key) => readItem(root, id, key)),
    );

    return items.filter((item) => item !== undefined);
};

const writeProposal = async (
    root: string,
    id: string,
    { key, proposal }: { key: ItemKey; proposal: Proposal | null },
) => {
    const html = itemFile(root, id, { kind: "proposed", key, ext: "html" });
    const json = itemFile(root, id, { kind: "proposed", key, ext: "json" });

    if (proposal === null) {
        await rm(html, { force: true });
        await rm(json, { force: true });

        return;
    }

    const { content, ...fields } = proposal;

    await write(html, content);

    if (Object.values<string | undefined>(fields).some((value) => value !== undefined)) {
        await write(json, stableJson(fields));
    } else await rm(json, { force: true });
};

const listChangesets = async (root: string): Promise<Changeset[]> => {
    const ids = await readdir(join(root, "changesets")).catch(ifMissing<string[]>([]));

    const all = await Promise.all(
        ids
            .filter((id) => CHANGESET_ID.test(id))
            .sort((a, b) => a.localeCompare(b))
            .map((id) => readJson<Changeset>(join(changesetDir(root, id), "changeset.json"))),
    );

    return all.filter((changeset) => changeset !== null);
};

/** Newest first. */
const listRuns = async (root: string, id: string): Promise<RunReport[]> => {
    const dir = join(changesetDir(root, id), "runs");

    const names = (await readdir(dir).catch(ifMissing<string[]>([]))).filter((name) =>
        name.endsWith(".json"),
    );

    const runs = await Promise.all(
        [...names]
            .sort((a, b) => b.localeCompare(a))
            .map((name) => readJson<RunReport>(join(dir, name))),
    );

    return runs.filter((run) => run !== null);
};

export const createStore = (root: string) => ({
    root,

    readSettings: async (): Promise<Settings> => ({
        ...DEFAULT_SETTINGS,
        ...(await readJson<Partial<Settings>>(join(root, "settings.json"))),
    }),

    writeSettings: (settings: Settings) => write(join(root, "settings.json"), stableJson(settings)),

    listChangesets: () => listChangesets(root),

    readChangeset: (id: string) =>
        readJson<Changeset>(join(changesetDir(root, id), "changeset.json")),

    writeChangeset: (changeset: Changeset) =>
        write(join(changesetDir(root, changeset.id), "changeset.json"), stableJson(changeset)),

    writeBase: async (id: string, key: ItemKey, { content, ...meta }: Snapshot & BaseMeta) => {
        await write(itemFile(root, id, { kind: "base", key, ext: "html" }), content);
        await write(itemFile(root, id, { kind: "base", key, ext: "json" }), stableJson(meta));
    },

    writeProposal: (id: string, key: ItemKey, proposal: Proposal | null) =>
        writeProposal(root, id, { key, proposal }),

    writeState: (id: string, key: ItemKey, state: ItemState) =>
        write(itemFile(root, id, { kind: "state", key, ext: "json" }), stableJson(state)),

    writeRun: (id: string, report: RunReport) =>
        write(
            join(
                changesetDir(root, id),
                "runs",
                `${report.at.replace(/[:.]/g, "-")}-${report.kind}.json`,
            ),
            stableJson(report),
        ),

    listRuns: (id: string) => listRuns(root, id),

    readItem: (id: string, key: ItemKey) => readItem(root, id, key),

    readItems: (id: string) => readItems(root, id),
});

const isAlive = (pid: number): boolean => {
    try {
        process.kill(pid, 0);

        return true;
    } catch (error) {
        return (error as NodeJS.ErrnoException).code === "EPERM";
    }
};

const readHolder = (path: string): { pid: number; startedAt: string } | null => {
    try {
        return JSON.parse(readFileSync(path, "utf8")) as { pid: number; startedAt: string };
        // eslint-disable-next-line joinery/no-silent-catch -- a lock file that's gone or mid-write means no live holder, and the claim loop retries
    } catch {
        return null;
    }
};

/** Claims `root` for this process, refusing while another live process holds it. */
export const lockStore = (root: string): void => {
    const path = join(root, ".server.lock");

    mkdirSync(root, { recursive: true });

    for (;;) {
        try {
            writeFileSync(
                path,
                stableJson({ pid: process.pid, startedAt: new Date().toISOString() }),
                { flag: "wx" },
            );
            // Nuxt dev reloads Nitro in a worker of the same process, so only the process may release.
            if (isMainThread) process.once("exit", () => rmSync(path, { force: true }));

            return;
        } catch (error) {
            if ((error as NodeJS.ErrnoException).code !== "EEXIST") throw error;
        }

        const holder = readHolder(path);

        if (holder?.pid === process.pid) return;

        if (holder && isAlive(holder.pid)) {
            throw new Refusal(
                `Another server (pid ${holder.pid}, started ${holder.startedAt}) is using ` +
                    `${root}; stop it first, or delete ${path} if it is gone.`,
            );
        }

        rmSync(path, { force: true });
    }
};

export type Store = ReturnType<typeof createStore>;
