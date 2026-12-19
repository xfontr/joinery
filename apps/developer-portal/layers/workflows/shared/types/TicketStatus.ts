import type { TICKET_STATUSES } from "#layers/workflows/shared/constants.ts";

export type TicketStatus = (typeof TICKET_STATUSES)[number];
