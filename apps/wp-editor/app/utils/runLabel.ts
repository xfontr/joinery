import type { RunReport } from "#shared/types/RunReport.ts";

type Translate = (key: string, params?: Record<string, unknown>) => string;

const RUN_MESSAGES = {
    apply: "run.apply",
    "dry-run": "run.dryRun",
    restore: "run.restore",
} as const;

/** One of what a kind of bulk run calls itself, what it did to an article, and what a rerun retries. */
export const runText = (
    t: Translate,
    kind: RunReport["kind"],
    part: "name" | "ok" | "doing" | "retried",
): string => t(`${RUN_MESSAGES[kind]}.${part}`);

export const runLabel = (
    t: Translate,
    { kind, incomplete }: Pick<RunReport, "kind" | "incomplete">,
): string => {
    const name = runText(t, kind, "name");

    return incomplete ? t("run.incomplete", { name }) : name;
};
