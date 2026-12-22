import type { Element, Root, RootContent } from "hast";
import type { Note } from "#layers/articles/shared/types/Note";
import { noteAnchor, noteReferenceAnchor } from "#layers/articles/shared/utils/noteAnchors";
import { eachElement, stringifyNodes } from "#layers/articles/server/utils/hast";

const NOTE_REFERENCE = /^#_ftn(\d+)$/;
const NOTE_BACKLINK = /^#_ftnref(\d+)$/;

const toNoteReference = (element: Element): void => {
    const id = element.tagName === "a" && NOTE_REFERENCE.exec(String(element.properties.href))?.[1];

    if (!id) return;

    const link: Element = {
        type: "element",
        tagName: "a",
        properties: { href: `#${noteAnchor(id)}`, id: noteReferenceAnchor(id) },
        children: [{ type: "text", value: id }],
    };

    Object.assign(element, { tagName: "sup", properties: {}, children: [link] });
};

const backlinkOf = (node: RootContent): string | undefined => {
    if (node.type !== "element" || node.tagName !== "p") return undefined;

    const [marker] = node.children;

    return marker?.type === "element" && marker.tagName === "a"
        ? NOTE_BACKLINK.exec(String(marker.properties.href))?.[1]
        : undefined;
};

export const extractNotes = (tree: Root): Note[] => {
    const notes: Note[] = [];
    const kept: RootContent[] = [];

    for (const node of tree.children) {
        const id = backlinkOf(node);

        if (id && node.type === "element") {
            notes.push({ id, html: stringifyNodes(node.children.slice(1)) });
        } else kept.push(node);
    }

    tree.children = kept;

    if (notes.length) eachElement(tree, toNoteReference);

    return notes;
};
