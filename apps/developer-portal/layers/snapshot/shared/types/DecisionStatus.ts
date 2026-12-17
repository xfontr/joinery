import type { DECISION_STATUSES } from "#layers/snapshot/shared/decisions.ts";

export type DecisionStatus = (typeof DECISION_STATUSES)[number];
