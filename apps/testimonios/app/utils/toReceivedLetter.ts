import type { Carta } from "#layers/catalog/shared/types/Carta";
import type { ReceivedLetter } from "~/types/ReceivedLetter";

export const toReceivedLetter = ({ slug, date, name, role, text }: Carta): ReceivedLetter => ({
    id: slug,
    date: date ?? "",
    name,
    role: role ?? "",
    text,
});
