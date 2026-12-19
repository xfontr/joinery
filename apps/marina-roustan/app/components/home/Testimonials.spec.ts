import { mountSuspended } from "@nuxt/test-utils/runtime";
import { describe, expect, it } from "vitest";
import Testimonials from "./Testimonials.vue";

const items = [
    { name: "Roser", lang: "es", text: "Gran psicóloga." },
    { name: "Marie-Eve", lang: "fr", text: "Une grande professionnelle." },
    { name: "Joan", lang: "es", text: "Muy recomendable." },
];

describe("testimonials", () => {
    it("sets the first review large and stacks the rest beside it, each once", async () => {
        const wrapper = await mountSuspended(Testimonials, { props: { items } });

        const names = wrapper.findAll("figcaption").map((caption) => caption.text());

        expect(names).toEqual(["Roser", "Marie-Eve", "Joan"]);
    });

    it("marks each review's own language, so a French one isn't read with Spanish rules", async () => {
        const wrapper = await mountSuspended(Testimonials, { props: { items } });

        expect(wrapper.findAll("figure").map((figure) => figure.attributes("lang"))).toEqual([
            "es",
            "fr",
            "es",
        ]);
    });

    it("renders no empty quote while there are no reviews", async () => {
        const wrapper = await mountSuspended(Testimonials, { props: { items: [] } });

        expect(wrapper.find("figure").exists()).toBe(false);
    });
});
