import type { Entry } from "@joinery/content";
import type { Carta } from "#layers/catalog/server/types/Carta";
import { toPicture } from "./picture";
import { toProtagonist } from "./protagonist";

export const toCarta = (entry: Entry): Carta => {
    const protagonist = toProtagonist(entry.title);

    return {
        slug: entry.slug,
        ...protagonist,
        html: entry.body.value,
        date: entry.publishedAt,
        image: toPicture(entry.image, protagonist.name),
    };
};
