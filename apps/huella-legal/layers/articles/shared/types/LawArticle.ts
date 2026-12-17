export interface LawArticle {
    law: string;
    title: string;
    paragraphs: string[];
    /** When this wording came into force. */
    inForceSince?: string;
    url: string;
}
