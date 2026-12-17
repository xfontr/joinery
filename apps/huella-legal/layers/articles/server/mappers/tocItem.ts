import type { Root } from "hast";
import type { TocItem } from "#layers/articles/shared/types/TocItem";
import { PAGE_ANCHORS } from "#layers/articles/shared/utils/pageAnchors";
import { eachElement, slugify, textContent } from "#layers/articles/server/utils/hast";

export const annotateHeadings = (tree: Root): TocItem[] => {
    const toc: TocItem[] = [];
    const used = new Set<string>(Object.values(PAGE_ANCHORS));

    eachElement(tree, (element) => {
        if (element.tagName !== "h2" && element.tagName !== "h3") return;

        const label = textContent(element);

        if (!label) return;

        const { id } = element.properties;
        const base = typeof id === "string" && id ? id : slugify(label) || "seccion";
        let anchor = base;
        let suffix = 2;

        while (used.has(anchor)) anchor = `${base}-${suffix++}`;

        used.add(anchor);
        element.properties.id = anchor;
        toc.push({ id: anchor, label, level: element.tagName === "h2" ? 2 : 3 });
    });

    return toc;
};
