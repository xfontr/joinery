import { mountSuspended } from "@nuxt/test-utils/runtime";
import { describe, expect, it } from "vitest";
import Latest from "./Latest.vue";

const posts = [
    {
        path: "/ayuda-contra-cancer/",
        title: "Ayuda contra el cáncer",
        date: "2020-05-24T10:40:35",
        description: "",
        lang: "es" as const,
    },
];

describe("latest posts", () => {
    it("shows the year a post went out beside its title, linking to the post", async () => {
        const wrapper = await mountSuspended(Latest, { props: { posts } });

        const row = wrapper.find("li a");

        expect([row.attributes("href"), row.find("span").text()]).toEqual([
            "/ayuda-contra-cancer/",
            "2020",
        ]);
    });
});
