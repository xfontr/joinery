import { milestoneIssues } from "./adapters/gh.ts";
import { commitLog } from "./adapters/git.ts";
import { activityByIssue, toSnapshot, type SnapshotIssue } from "./domain/snapshot.ts";

/** The milestone's issues as the snapshot would hold them, read from GitHub now. */
export const liveIssues = (milestone: string): SnapshotIssue[] =>
    toSnapshot(milestone, milestoneIssues(milestone), [], activityByIssue(commitLog()), "").issues;
