import type { Term } from "@joinery/content";
import { VOLUMES } from "#layers/catalog/shared/constants";
import type { Volumen } from "#layers/catalog/shared/types/Volumen";

const PAGE_OF_TERM = new Map<string, string>(
    Object.entries(VOLUMES).flatMap(([page, { terms }]) => terms.map((term) => [term, page])),
);

export const toVolumen = ({ slug, name }: Term): Volumen => {
    const page = PAGE_OF_TERM.get(slug);

    return page ? { slug, name, path: `/${page}/` } : { slug, name };
};

export const toVolumes = (terms: Term[]): Volumen[] =>
    terms.filter(({ resource }) => resource === "volumen").map(toVolumen);
