/** Why an edit was refused; `code` names a `workflowEdit.problems` message and `params` fills it. */
export interface EditProblem {
    code:
        | "badAction"
        | "badPageId"
        | "badPageType"
        | "badPages"
        | "badProjectId"
        | "badSettledState"
        | "badSwitch"
        | "badTicketSize"
        | "blockHasTickets"
        | "blockOff"
        | "exists"
        | "milestoneTaken"
        | "missing"
        | "noMilestone"
        | "noNote"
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
