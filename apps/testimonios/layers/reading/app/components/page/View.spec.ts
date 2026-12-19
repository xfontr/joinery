import { serveEndpoint } from "@joinery/configs/vitest/utils/nuxt";
import { mountSuspended } from "@nuxt/test-utils/runtime";
import { beforeEach, describe, expect, it } from "vitest";
import PageView from "./View.vue";

const mount = () => mountSuspended(PageView, { props: { slug: "aviso-legal" } });

// useFetch serves a payload it already holds, which would outlive the test that fetched it
beforeEach(() => {
    clearNuxtData();
});

describe("page view", () => {
    it("titles the page from WordPress and renders its body", async () => {
        serveEndpoint("/api/pages/aviso-legal", () => ({
            slug: "aviso-legal",
            title: "Aviso legal",
            html: "<h2>Titular</h2><p>Datos.</p>",
        }));

        const wrapper = await mount();

        expect([wrapper.find("h1").text(), wrapper.find("h2").text()]).toEqual([
            "Aviso legal",
            "Titular",
        ]);
    });
});
