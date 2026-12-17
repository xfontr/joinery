export interface CapabilityActivity {
    /** Distinct days with a commit, per week of the project's timeline, so each value is 0–7. */
    weeks: number[];
    commits: number;
    days: number;
    /** Tickets with at least one commit. */
    tickets: number;
    lastDay: string | null;
}
