import type { DECISION_OUTCOMES } from "#layers/snapshot/shared/decisions.ts";

export type DecisionOutcome = (typeof DECISION_OUTCOMES)[number];
