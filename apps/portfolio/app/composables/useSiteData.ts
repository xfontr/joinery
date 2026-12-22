import type { SiteData } from "~/types/SiteData";

const EMPTY: SiteData = {
    benchmarks: [],
    decisions: [],
    workflows: { projects: [], templates: [], lessons: 0 },
    rules: null,
    specs: null,
};

/**
 * One cut of the portal's payload under its own key, so a page's payload carries only that cut.
 * With `dataUrl` unset every cut is empty; set, a failed fetch fails the page and so the build.
 */
const useSiteData = async <T>(key: string, pick: (data: SiteData) => T) => {
    const { dataUrl } = useRuntimeConfig().public;

    const result = await useAsyncData(
        `site-${key}`,
        async () => pick(dataUrl ? await $fetch<SiteData>(dataUrl) : EMPTY),
        { default: () => pick(EMPTY) },
    );

    if (result.error.value) {
        throw createError({ status: 502, message: `${dataUrl}: ${result.error.value.message}` });
    }

    return result;
};

export const useBenchmarks = () =>
    useSiteData("benchmarks", ({ benchmarks }) =>
        benchmarks.map((item) => ({ ...item, screenshot: portalUrl(item.screenshot) })),
    );

/** The named reports; a payload that lists decisions but lacks one of them fails the page. */
export const useDecisionReports = (ids: readonly string[]) =>
    useSiteData(`decisions-${ids.join("-")}`, ({ decisions }) => {
        const missing = decisions.length
            ? ids.filter((id) => !decisions.some((report) => report.id === id))
            : [];

        if (missing.length) throw new Error(`the portal has no decision ${missing.join(", ")}`);

        return decisions.filter(({ id }) => ids.includes(id));
    });

export const useWorkflowMaps = () =>
    useSiteData("workflow-maps", ({ workflows }) =>
        workflows.projects.map(({ id, title, map }) => ({ id, title, map })),
    );

export const useWorkflowTemplates = () =>
    useSiteData("workflow-templates", ({ workflows }) => ({
        templates: workflows.templates,
        lessons: workflows.lessons,
    }));

export const useRuleCounts = () => useSiteData("rule-counts", ({ rules }) => rules);

export const useSpecTotal = () => useSiteData("spec-total", ({ specs }) => specs);
