/** Why an edit was refused; `code` names a `workflowEdit.problems` message and `params` fills it. */
export interface EditProblem {
    code:
        | "badAction"
        | "badPageId"
        | "badPageType"
        | "badPages"
        | "badProjectId"
        | "badSwitch"
        | "badTicketSize"
        | "exists"
        | "milestoneTaken"
        | "missing"
        | "noMilestone"
        | "noPageTitle"
        | "noTemplate"
        | "noTitle"
        | "openTickets"
        | "orphaned"
        | "pageIdTaken"
        | "sizeFixed"
        | "unparsable"
        | "unswitchable";
    params: Record<string, string | number>;
}
