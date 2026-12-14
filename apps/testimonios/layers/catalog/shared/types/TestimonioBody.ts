/** About 1,900 interviews hold no text, only a link to their PDF in WordPress's uploads. */
export type TestimonioBody = { format: "html"; html: string } | { format: "pdf"; url: string };
