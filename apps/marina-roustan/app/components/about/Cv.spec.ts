import { mountSuspended } from "@nuxt/test-utils/runtime";
import { describe, expect, it } from "vitest";
import Cv from "./Cv.vue";

const props = {
    work: [{ title: "Consulta propia", text: "Desde 1994." }],
    education: [
        { year: "2010", text: "Doctorado" },
        { year: "2008", text: "Especialista" },
    ],
    publications: [{ year: "2020", text: "Niños en los procesos de divorcio" }],
    memberships: "Socia de la EFPA.",
    cvUrl: "https://marinaroustan.com/cv.pdf",
};

describe("CV sections", () => {
    it("keeps education and publications as ordered year rows, in the order given", async () => {
        const wrapper = await mountSuspended(Cv, { props });

        const lists = wrapper
            .findAll("ol")
            .map((list) => list.findAll("li").map((row) => row.text()));

        expect(lists).toEqual([
            ["2010Doctorado", "2008Especialista"],
            ["2020Niños en los procesos de divorcio"],
        ]);
    });

    it("opens the CV PDF in a new tab", async () => {
        const wrapper = await mountSuspended(Cv, { props });

        expect(wrapper.find(`a[href='${props.cvUrl}']`).attributes("target")).toBe("_blank");
    });
});
