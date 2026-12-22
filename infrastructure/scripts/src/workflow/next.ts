import process from "node:process";
import { out } from "../shared/adapters/io.ts";
import { flag, type Args } from "../shared/cli.ts";
import { ExpectedError } from "../shared/errors.ts";
import { oneProject, projectMap, readProject } from "./adapters/files.ts";
import { fileableNow } from "./domain/filing.ts";
import { describeQueue, nextReport } from "./domain/queue.ts";
import { syncTargetOf } from "./domain/snapshot.ts";
import { liveIssues } from "./liveIssues.ts";

/** What can be taken or filed now, read live from GitHub rather than from the last snapshot. */
export const next = ({ positionals }: Args): void => {
    const id = oneProject(positionals);
    const read = syncTargetOf(readProject(id));

    if ("problem" in read) throw new ExpectedError(`${id}.yaml can't be read: ${read.problem}.`);

    const issues = liveIssues(read.milestone);
    const map = projectMap(id);
    const fileable = fileableNow(map, issues);

    if (flag("json")) {
        const titles = new Map(map.blocks.map((block) => [block.id, block.title]));

        const blocks = fileable.map((ids) =>
            ids.map((block) => ({ id: block, title: titles.get(block) ?? block })),
        );

        process.stdout.write(`${JSON.stringify(nextReport(id, read.milestone, blocks, issues))}\n`);

        return;
    }

    const lines = [
        ...(fileable.length > 0
            ? [
                  `Can file now (${fileable.length}) · pnpm workflow:file ${id} --yes`,
                  ...fileable.map((ids) => `  ${ids.join(" + ")}`),
              ]
            : []),
        ...describeQueue(issues),
    ];

    if (lines.length === 0) {
        out.success(`${id}: nothing open in ${read.milestone}.`);

        return;
    }

    out.note(lines.join("\n"), `${id} · ${read.milestone}`);
};
