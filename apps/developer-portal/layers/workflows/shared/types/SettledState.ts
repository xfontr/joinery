import type { SETTLED_STATES } from "#layers/workflows/shared/constants.ts";

export type SettledState = (typeof SETTLED_STATES)[number];
