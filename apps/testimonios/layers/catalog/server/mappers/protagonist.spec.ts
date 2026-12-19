import { describe, expect, it } from "vitest";
import { toProtagonist } from "./protagonist";

describe("toProtagonist", () => {
    it.each([
        ["ANTONI DAURA I JORBA", "Antoni Daura i Jorba"],
        ["MARÍA PILAR HERNÁNDEZ MALO", "María Pilar Hernández Malo"],
        ["JOSEP LLUÍS GARCÍA-PAGE D’ORS", "Josep Lluís García-Page d’Ors"],
        [
            "ALEJANDRO HERNANZ ARBELOA, JOSÉ RAMÓN HERNANZ ARBEOLA y ÀNGEL HERNANZ SERRADILLA",
            "Alejandro Hernanz Arbeloa, José Ramón Hernanz Arbeola y Àngel Hernanz Serradilla",
        ],
    ])("title-cases %o, so the A–Z index doesn't shout a third of its names", (title, name) => {
        expect(toProtagonist(title).name).toBe(name);
    });

    it("leaves a name already in mixed case as it was written", () => {
        expect(toProtagonist("Emiliano García-Page Sánchez").name).toBe(
            "Emiliano García-Page Sánchez",
        );
    });

    it.each([
        ["Sr. Felipe Merino Inaraja", "Sr.", "Felipe Merino Inaraja"],
        ["Sra. SORAYA ÁLVAREZ AFONSO ", "Sra.", "Soraya Álvarez Afonso"],
        ["DR. AGUSTÍ FILOMENO I MAYANS", "DR.", "Agustí Filomeno i Mayans"],
        ["Excmo. Sr. Juan Roig", "Excmo. Sr.", "Juan Roig"],
    ])("splits the honorific off %o, so the index sorts by the name", (title, honorific, name) => {
        expect(toProtagonist(title)).toMatchObject({ honorific, name });
    });

    it.each([
        ["Daniel Marí Miguel – CEO de Keapps", "Daniel Marí Miguel", "CEO de Keapps"],
        [
            "CARLES REIXACH. Futbolista, entrenador y técnico del FC Barcelona",
            "Carles Reixach",
            "Futbolista, entrenador y técnico del FC Barcelona",
        ],
        [
            "Josep M. Fernández Novell – Decano del Il·lustre Col·legi Oficial de Químics",
            "Josep M. Fernández Novell",
            "Decano del Il·lustre Col·legi Oficial de Químics",
        ],
        [
            "Fdº Gabriel Amat Ayllón. Presidente de la Excma. Diputación Provincial de Almería",
            "Fdº Gabriel Amat Ayllón",
            "Presidente de la Excma. Diputación Provincial de Almería",
        ],
    ])(
        "reads the role after the name in %o, without cutting at an initial",
        (title, name, role) => {
            expect(toProtagonist(title)).toEqual({ name, role, honorific: undefined });
        },
    );

    it("gives no role to a title that names only a person", () => {
        expect(toProtagonist("SANTIAGO PLANS I ROGER").role).toBeUndefined();
    });
});
