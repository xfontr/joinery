import type { FINDING_STATUSES } from "#layers/snapshot/shared/audits.ts";

export type FindingStatus = (typeof FINDING_STATUSES)[number];
