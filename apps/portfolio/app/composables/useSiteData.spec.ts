import { serveEndpoint, withSetup } from "@joinery/configs/vitest/utils/nuxt";
import { afterEach, describe, expect, it } from "vitest";
import type { SiteData } from "~/types/SiteData";

const DATA_URL = "https://portal.test/embed/data.json";

const DATA = {
    benchmarks: [{ id: "rauno-me", title: "rauno.me", screenshot: "/shots/rauno-me.webp" }],
    decisions: [],
    workflows: { projects: [], templates: [], lessons: 7 },
    rules: { enabled: 2, inHouse: 1 },
    specs: 42,
} satisfies SiteData;

const read = async <T>(use: () => Promise<{ data: { value: T } }>) => {
    const { value } = await withSetup(async () => {
        const { data } = await use();

        return { data };
    });

    return value.data.value;
};

afterEach(() => {
    useRuntimeConfig().public.dataUrl = "";
});

describe("useSiteData", () => {
    it("builds every figure empty when no payload URL is set, as a local build does", async () => {
        expect(await read(useSpecTotal)).toBeNull();
        expect(await read(useWorkflowTemplates)).toEqual({ templates: [], lessons: 0 });
    });

    it("resolves a benchmark screenshot against the portal, since the path is the portal's", async () => {
        useRuntimeConfig().public.dataUrl = DATA_URL;
        serveEndpoint(DATA_URL, () => DATA);

        const [benchmark] = await read(useBenchmarks);

        expect(benchmark?.screenshot).toBe(portalUrl("/shots/rauno-me.webp"));
    });

    // A deploy that silently drops every figure is worse than one that fails
    it("fails when a payload URL is set but does not answer", async () => {
        useRuntimeConfig().public.dataUrl = DATA_URL;
        serveEndpoint(DATA_URL, () => {
            throw createError({ status: 503 });
        });

        await expect(read(useSpecTotal)).rejects.toMatchObject({ status: 502 });
    });

    describe("useDecisionReports", () => {
        const REPORT = { id: "0009-comments", number: "0009", title: "Comments", status: null };

        // A renamed report would leave its link a 404 and its preview empty, with no other check
        it("fails when the portal lists decisions but not one the page names", async () => {
            useRuntimeConfig().public.dataUrl = DATA_URL;
            serveEndpoint(DATA_URL, () => ({ ...DATA, decisions: [REPORT] }));

            await expect(
                read(() => useDecisionReports(["0009-comments", "0028-renamed"])),
            ).rejects.toMatchObject({ status: 502 });
        });

        it("returns the named reports when the portal has them", async () => {
            useRuntimeConfig().public.dataUrl = DATA_URL;
            serveEndpoint(DATA_URL, () => ({ ...DATA, decisions: [REPORT] }));

            expect(await read(() => useDecisionReports(["0009-comments"]))).toEqual([REPORT]);
        });

        it("checks nothing when no payload is set, as a local build has none", async () => {
            expect(await read(() => useDecisionReports(["0028-renamed"]))).toEqual([]);
        });
    });
});
