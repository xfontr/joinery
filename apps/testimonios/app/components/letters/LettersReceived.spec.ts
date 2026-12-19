import { mountSuspended } from "@nuxt/test-utils/runtime";
import { describe, expect, it } from "vitest";
import type { ReceivedLetter } from "~/types/ReceivedLetter";
import LettersReceived from "./LettersReceived.vue";

const LETTER = {
    date: "2023-05-26",
    name: "Joan Ribó",
    role: "Alcalde de València",
    text: "Vull agrair…",
} satisfies ReceivedLetter;

const LETTERS = [LETTER];

describe("letters received", () => {
    it("dates each letter in a machine-readable form beside the printed one", async () => {
        const wrapper = await mountSuspended(LettersReceived, {
            props: { title: "Cartas recibidas", letters: LETTERS },
        });

        const time = wrapper.find("time");

        expect([time.attributes("datetime"), time.text()]).toEqual(["2023-05-26", "26.05.2023"]);
    });

    it("anchors a letter at its id, where its old page redirects", async () => {
        const wrapper = await mountSuspended(LettersReceived, {
            props: {
                title: "Cartas recibidas",
                letters: [{ ...LETTER, id: "joan-ribo" }],
            },
        });

        expect(wrapper.find("li").attributes("id")).toBe("joan-ribo");
    });
});
