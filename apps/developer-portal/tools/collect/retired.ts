import { dirname } from "node:path";
import parseDiff, { type File } from "parse-diff";
import type { ProjectNode } from "#layers/snapshot/shared/types/ProjectNode.ts";
import type { RetiredProject } from "#layers/snapshot/shared/types/RetiredProject.ts";
import { git } from "../lib/run.ts";
import { isDeclaredTag } from "./graph.ts";

const MANIFESTS = [
    "apps/*/package.json",
    "packages/*/package.json",
    "infrastructure/*/package.json",
];

type Deletion = Omit<RetiredProject, "commits">;

interface CommitHeader {
    commit: string;
    deletedAt: string;
    subject: string;
}

const removedText = ({ chunks }: File): string => {
    const removed = chunks.flatMap(({ changes }) => changes.filter(({ type }) => type === "del"));

    return removed.map(({ content }) => content.slice(1)).join("\n");
};

const toDeletion = (file: File, header: CommitHeader): Deletion | undefined => {
    const path = file.from;
    let manifest: { name?: string; nx?: { tags?: string[] } };

    try {
        manifest = JSON.parse(removedText(file)) as typeof manifest;
        // eslint-disable-next-line joinery/no-silent-catch -- a hunk that isn't a whole manifest has nothing to read, whatever is wrong with it
    } catch {
        return undefined;
    }

    if (!path || !manifest.name) return undefined;

    return {
        name: manifest.name,
        root: dirname(path),
        tags: (manifest.nx?.tags ?? []).filter(isDeclaredTag),
        ...header,
    };
};

const deletionsIn = (entry: string): Deletion[] => {
    const [headerLine = "", ...patch] = entry.split("\n");
    const [commit = "", deletedAt = "", subject = ""] = headerLine.split("\t");

    return parseDiff(patch.join("\n"))
        .map((file) => toDeletion(file, { commit, deletedAt, subject }))
        .filter((deletion) => deletion !== undefined);
};

/** One project per deleted `package.json`, read from the patch since `git show` is off the allowlist. */
export const parseDeletions = (log: string, live: ProjectNode[]): Deletion[] => {
    const liveNames = new Set(live.map((project) => project.name));
    const byName = new Map<string, Deletion>();

    for (const entry of log.split("\0").filter(Boolean)) {
        for (const deletion of deletionsIn(entry)) {
            if (!liveNames.has(deletion.name) && !byName.has(deletion.name)) {
                byName.set(deletion.name, deletion);
            }
        }
    }

    return [...byName.values()].sort((a, b) => a.name.localeCompare(b.name));
};

export const collectRetired = async (live: ProjectNode[]): Promise<RetiredProject[]> => {
    const log = await git([
        "log",
        "--diff-filter=D",
        "-p",
        // A user's diff config would otherwise decide what counts as deleted and how the patch reads.
        "--find-renames",
        "--no-ext-diff",
        "--no-color",
        "--src-prefix=a/",
        "--dst-prefix=b/",
        "--format=%x00%H%x09%cs%x09%s",
        "--",
        ...MANIFESTS,
    ]);

    return Promise.all(
        parseDeletions(log, live).map(async (project) => ({
            ...project,
            commits: Number.parseInt(
                (await git(["rev-list", "--count", project.commit, "--", project.root])).trim(),
                10,
            ),
        })),
    );
};
