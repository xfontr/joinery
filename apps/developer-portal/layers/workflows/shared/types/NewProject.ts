import type { NewPage } from "./NewPage.ts";
import type { TicketSize } from "./TicketSize.ts";

export interface NewProject {
    id: string;
    title: string;
    template: string;
    area: string;
    milestone: string;
    summary: string;
    switches: Record<string, boolean>;
    ticketSize: TicketSize;
    extras: NewPage[];
}
