import type { Nuxt } from "@nuxt/schema";
import { fakeEntry, wordpressHandlers } from "@joinery/content/testing";
import { http, HttpResponse } from "msw";
import { setupServer } from "msw/node";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

const kit = vi.hoisted(() => ({ extendRouteRules: vi.fn() }));

vi.mock("nuxt/kit", () => ({
    defineNuxtModule: (definition: unknown) => definition,
    extendRouteRules: kit.extendRouteRules,
}));

const { setup } = (await import("./rendering")).default as unknown as {
    setup: (options: unknown, nuxt: Nuxt) => void;
};

type Ignore = (route: string) => boolean;
type RoutesHook = (context: { routes: Set<string> }) => Promise<void>;

const BASE_URL = "http://wordpress.test";

// One past WordPress's ceiling of 50 a page, so the slugs span two pages
const INTERVIEWS = Array.from({ length: 51 }, (_, index) =>
    fakeEntry({ slug: `entrevistado-${index}` }),
);

const PROLOGUES = [fakeEntry({ slug: "prologuista" })];
const OBRAS = [fakeEntry({ slug: "la-web-de-dios" })];

// A volume page, the legal notice, and a draft the page shell assigns no template
const PAGES = ["crisi-i-perspectiva", "aviso-legal", "elementor-pagina-30883"].map((slug) =>
    fakeEntry({ slug }),
);

const server = setupServer(
    ...wordpressHandlers(BASE_URL, {
        entrevista: INTERVIEWS,
        prologo: PROLOGUES,
        obra: OBRAS,
        pages: PAGES,
    }),
);

const install = (options: Record<string, unknown> = {}) => {
    const hooks = new Map<string, RoutesHook>();

    const nuxt = {
        options: {
            dev: false,
            nitro: { prerender: { routes: [] } },
            runtimeConfig: { content: { vendor: { name: "wordpress", baseURL: "" } } },
            ...options,
        },
        hook: (name: string, fn: RoutesHook) => hooks.set(name, fn),
    };

    setup({}, nuxt as unknown as Nuxt);

    return hooks;
};

const collectRoutes = async (hook: RoutesHook | undefined) => {
    const routes = new Set<string>();

    await hook?.({ routes });

    return routes;
};

beforeAll(() => {
    server.listen({ onUnhandledFrame: "error" });
});

beforeEach(() => {
    vi.clearAllMocks();
    vi.stubEnv("NUXT_CONTENT_VENDOR_BASE_URL", BASE_URL);
});

afterEach(() => {
    server.resetHandlers();
    vi.unstubAllEnvs();
    vi.useRealTimers();
});

afterAll(() => {
    server.close();
});

describe("the rendering module", () => {
    it("marks every page prerendered but the API, even in a build that prerenders nothing", () => {
        vi.stubEnv("NUXT_CONTENT_VENDOR_BASE_URL", "");

        install();

        expect(kit.extendRouteRules).toHaveBeenCalledWith("/**", { prerender: true });
        expect(kit.extendRouteRules).toHaveBeenCalledWith("/api/**", { prerender: false });
    });

    it("lists nothing without a WordPress, as in CI's e2e build", () => {
        vi.stubEnv("NUXT_CONTENT_VENDOR_BASE_URL", "");

        expect(install().has("prerender:routes")).toBe(false);
    });

    it("prerenders only the listed routes but the home without a WordPress, so no page bakes in a failed read", () => {
        vi.stubEnv("NUXT_CONTENT_VENDOR_BASE_URL", "");

        const config: { prerender: { routes: string[]; ignore?: Ignore[] } } = {
            prerender: { routes: ["/", "/robots.txt"] },
        };

        (install().get("nitro:config") as unknown as (nitro: typeof config) => void)(config);

        const ignored = (route: string) =>
            (config.prerender.ignore ?? []).some((pattern) => pattern(route));

        expect(
            [
                "/",
                "/_payload.json",
                "/robots.txt",
                "/prologos/",
                "/prologos/_payload.json",
                "/aviso-legal/",
            ].map(ignored),
        ).toEqual([true, true, false, true, true, true]);
    });

    it.each([{ _prepare: true }, { dev: true }])(
        "stays out of %o, which writes no output",
        (options) => {
            expect(install(options).size).toBe(0);
        },
    );

    it("prerenders every interview across pages, every prologue and every obra at its old permalink", async () => {
        const routes = await collectRoutes(install().get("prerender:routes"));

        expect(
            [...routes].filter((route) => /^\/(?:entrevista|prologo|obra)\//.test(route)).sort(),
        ).toEqual(
            [
                ...INTERVIEWS.map(({ slug }) => `/entrevista/${slug}/`),
                "/prologo/prologuista/",
                "/obra/la-web-de-dios/",
            ].sort(),
        );
    });

    it("prerenders only the WordPress pages the page shell has a template for", async () => {
        const routes = await collectRoutes(install().get("prerender:routes"));

        expect(
            [...routes].filter((route) => !/^\/(?:entrevista|prologo|obra)\//.test(route)).sort(),
        ).toEqual(["/aviso-legal/", "/crisi-i-perspectiva/"]);
    });

    it("fails the build when WordPress can't list them", async () => {
        server.use(http.get(`${BASE_URL}/*`, () => HttpResponse.json({}, { status: 503 })));

        vi.useFakeTimers({ toFake: ["setTimeout"] });

        const routes = collectRoutes(install().get("prerender:routes")).catch(
            (caught: unknown) => caught,
        );

        await vi.runAllTimersAsync();

        await expect(routes).resolves.toMatchObject({ upstreamStatus: 503 });
    });
});
