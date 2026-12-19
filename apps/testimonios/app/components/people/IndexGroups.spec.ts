import { mountSuspended } from "@nuxt/test-utils/runtime";
import { describe, expect, it } from "vitest";
import IndexGroups from "./IndexGroups.vue";

describe("index groups", () => {
    it("links a name that has a page and leaves one without as plain text", async () => {
        const wrapper = await mountSuspended(IndexGroups, {
            props: {
                groups: [
                    [
                        "A",
                        [
                            { name: "Albert", to: "/entrevista/albert/" },
                            { name: "Anna", role: "Rectora" },
                        ],
                    ],
                ],
            },
        });

        expect(wrapper.findAll("a").map((link) => [link.text(), link.attributes("href")])).toEqual([
            ["Albert", "/entrevista/albert/"],
        ]);
    });

    it("gives each group the id its anchor names, so a letter bar can jump to it", async () => {
        const wrapper = await mountSuspended(IndexGroups, {
            props: {
                groups: [["B", [{ name: "Berta" }]]],
                anchor: (heading: string) => `indice-${heading.toLowerCase()}`,
            },
        });

        expect(wrapper.find("section").attributes("id")).toBe("indice-b");
    });
});
