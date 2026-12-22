import { stringify } from "yaml";
import type { NewProject } from "./types/NewProject.ts";
import type { PageProblem } from "./types/PageProblem.ts";

/** Also the file name, so nothing that could climb out of `projects/` gets through. */
export const PROJECT_ID = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** A title as a project id: accents dropped, anything else between words a dash. */
export const projectSlug = (title: string): string =>
    title
        .normalize("NFD")
        .replace(/\p{M}/gu, "")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");

/** A page's block id from its title, ending in `-page` like the hand-written extras do. */
export const pageId = (title: string): string => {
    const slug = projectSlug(title);

    return !slug || /(?:^|-)page$/.test(slug) ? slug : `${slug}-page`;
};

/** Why each page can't be written yet, or null; `taken` are the template's own block ids. */
export const pageProblems = (
    pages: { title: string }[],
    taken: Set<string>,
): (PageProblem | null)[] =>
    pages.map(({ title }, index) => {
        const id = pageId(title);

        if (!title.trim()) return { code: "untitled", id };
        if (!id) return { code: "noId", id };
        if (taken.has(id)) return { code: "taken", id };

        if (pages.slice(0, index).some((other) => pageId(other.title) === id)) {
            return { code: "duplicate", id };
        }

        return null;
    });

/** A new project's file; YAML 1.1 quoting keeps `Yes` or `null` a string for older readers too. */
export const projectYaml = ({ extras, ticketSize, switches, ...fields }: NewProject): string =>
    stringify(
        { ...fields, switches, ticketSize, ...(extras.length > 0 ? { extras } : {}) },
        { version: "1.1" },
    );

/** The opening of `projects/<id>.diary.md`, before its first line. */
export const diaryHeader = (title: string): string =>
    [
        `# 📓 ${title} diary`,
        "",
        "What in the workflow worked and what went wrong. The format and when to write are in",
        "[the workflows README](../../../docs/workflows/README.md#diary).",
        "",
        "",
    ].join("\n");
