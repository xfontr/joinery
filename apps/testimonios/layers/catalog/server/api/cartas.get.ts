import type { Carta } from "#layers/catalog/server/types/Carta";
import { toCarta } from "#layers/catalog/server/mappers/carta";
import { readAllEntries } from "#layers/catalog/server/services/catalogIndex";

const newestFirst = (a: Carta, b: Carta): number => (b.date ?? "").localeCompare(a.date ?? "");

export default defineEventHandler(async (event): Promise<Carta[]> =>
    (await readAllEntries(event, "agradecimiento")).map(toCarta).sort(newestFirst),
);

defineRouteMeta({
    openAPI: { tags: ["Catalog"], summary: "List every letter of thanks, newest first" },
});
