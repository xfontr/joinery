import { mountSuspended } from "@nuxt/test-utils/runtime";
import { describe, expect, it } from "vitest";
import CancerBand from "./CancerBand.vue";

const book = { title: "Cáncer: cuando habla el cuerpo", image: "/libro.png" };

describe("cancer band", () => {
    it("names the book on its cover image and sets its title apart in the sentence", async () => {
        const wrapper = await mountSuspended(CancerBand, { props: { book } });

        expect(wrapper.find("img").attributes("alt")).toContain(book.title);
        expect(wrapper.find("em").text()).toBe(book.title);
    });

    it("sends the call to talk to the contact section on the same page", async () => {
        const wrapper = await mountSuspended(CancerBand, { props: { book } });

        expect(wrapper.find("a[href='/#contacto']").exists()).toBe(true);
    });
});
