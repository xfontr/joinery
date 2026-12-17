import type { FindingStatus } from "./FindingStatus.ts";

export interface AuditFinding {
    id: string;
    /** The `##` heading the finding's table sits under, emoji stripped — `Bugs`, `Duplication`. */
    category: string;
    /** Null when the cell's first word isn't in the vocabulary, which `auditProblems` reports. */
    status: FindingStatus | null;
    /** Whatever follows the status word — `fixed #152` carries `#152`. */
    ref: string | null;
}
