import type { AUDIT_STATES } from "#layers/snapshot/shared/audits.ts";

export type AuditState = (typeof AUDIT_STATES)[number];
