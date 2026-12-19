import { mountSuspended } from "@nuxt/test-utils/runtime";
import { describe, expect, it } from "vitest";
import Founder from "./Founder.vue";

describe("founder", () => {
    it("names the photo for a screen reader as well as captioning it", async () => {
        const wrapper = await mountSuspended(Founder, {
            props: {
                name: "Àngel Font",
                lead: "Fundó la editorial.",
                photo: "/af.jpg",
                alt: "Àngel Font con Xavier Trias",
                caption: "Àngel Font, a la derecha.",
            },
        });

        expect([
            wrapper.find("figure img").attributes("alt"),
            wrapper.find("figcaption").text(),
        ]).toEqual(["Àngel Font con Xavier Trias", "Àngel Font, a la derecha."]);
    });
});
