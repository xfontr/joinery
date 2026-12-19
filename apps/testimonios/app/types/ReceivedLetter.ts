import type { Quote } from "./Quote";

export interface ReceivedLetter extends Quote {
    /** `YYYY-MM-DD`. */
    date: string;
    /** The letter's anchor, which its old `/agradecimiento/<slug>/` page redirects to. */
    id?: string;
}
