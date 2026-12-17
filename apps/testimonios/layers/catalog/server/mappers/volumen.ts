import type { Term } from "@joinery/content";
import type { Volumen } from "#layers/catalog/shared/types/Volumen";

export const toVolumen = ({ slug, name }: Term): Volumen => ({ slug, name });

export const toVolumes = (terms: Term[]): Volumen[] =>
    terms.filter(({ resource }) => resource === "volumen").map(toVolumen);
