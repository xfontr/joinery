import { serveEndpoint, withSetup } from "@joinery/configs/vitest/utils/nuxt";
import { beforeEach, describe, expect, it } from "vitest";
import { useCatalogRead } from "./useCatalogRead";

interface Item {
    title: string;
    seo?: { description?: string };
}

const URL = "/api/pages/aviso-legal";

const setUp = () =>
    withSetup(() =>
        useCatalogRead<Item>(
            () => URL,
            ({ title }) => title,
        ),
    ).then(
        ({ value }) => ({ data: value.value, failure: undefined }),
        (failure: unknown) => ({ data: undefined, failure }),
    );

// useFetch serves a payload it already holds, which would outlive the test that fetched it
beforeEach(() => {
    clearNuxtData();
});

describe("useCatalogRead", () => {
    it("hands the page the catalog's answer", async () => {
        serveEndpoint(URL, () => ({ title: "Aviso legal" }));

        const { data, failure } = await setUp();

        expect(failure).toBeUndefined();
        expect(data).toEqual({ title: "Aviso legal" });
    });

    it("turns a catalog 404 into the page's own 404", async () => {
        serveEndpoint(URL, () => new Response("Not found", { status: 404 }));

        expect((await setUp()).failure).toMatchObject({ status: 404 });
    });
});
