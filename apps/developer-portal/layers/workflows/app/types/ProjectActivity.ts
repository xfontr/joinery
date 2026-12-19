import type { CapabilityActivity } from "./CapabilityActivity.ts";

export interface ProjectActivity {
    /** The Monday that starts each week, as `YYYY-MM-DD`. */
    weeks: string[];
    /** The busiest week any one capability had, the shared top of every sparkline. */
    peak: number;
    /** Every calendar day from the first commit to the last, as `YYYY-MM-DD`. */
    days: string[];
    /** Capabilities with a commit, per day and stage, in the template's stage order. */
    byStage: number[][];
    /** The most capabilities any one day moved across all stages, the shared top of the strip. */
    busiest: number;
    capabilities: Record<string, CapabilityActivity>;
    /** Null on a replayed day before the first commit. */
    lastDay: string | null;
}
