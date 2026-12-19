import type { Quote } from "./Quote";

export interface ReceivedLetter extends Quote {
    /** `YYYY-MM-DD`. */
    date: string;
}
