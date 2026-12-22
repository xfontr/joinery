import { areaLabel, folderOf } from "#layers/snapshot/shared/projectAreas.ts";
import type { ComputedRef } from "vue";
import type { PageTab } from "~/types/PageTab";
import type { ProjectTab } from "~/types/ProjectTab";
import type { ProjectTabRow } from "~/types/ProjectTabRow";

const BUILT_IN = ["readme", "coverage", "deps", "issues"];

/** The built-in tabs and the ones other layers register through `projectTabs`, with their rows. */
const useProjectTabs = () => {
    const { t } = useI18n();

    const { projectTabs = {} }: { projectTabs?: Record<string, ProjectTab | undefined> } =
        useAppConfig();

    const registered = Object.entries(projectTabs)
        .filter((tab): tab is [string, ProjectTab] => tab[1] !== undefined)
        .map(([id, entry]) => ({
            id,
            ...entry,
            label: t(`projectTabs.${id}.label`),
            empty: t(`projectTabs.${id}.empty`),
        }));

    const all = [
        ...BUILT_IN.map((id) => ({ id, label: t(`project.tabs.${id}`) })),
        ...registered.map(({ id, label }) => ({ id, label })),
    ];

    const reads = registered.map((entry) =>
        useFetch<Record<string, ProjectTabRow[]>>(entry.rows, {
            key: `project-tab-${entry.id}`,
            default: () => ({}),
        }),
    );

    return { registered, all, reads, rows: reads.map((read) => read.data) };
};

/** The project's coverage totals and the outdated dependencies it uses. */
const useProjectHealth = (root: ComputedRef<string | undefined>) => {
    const coverageSnapshot = coverageArtifact();
    const deps = depsArtifact();

    return {
        coverage: computed(() =>
            coverageSnapshot?.projects.find((item) => item.root === root.value),
        ),
        outdated: computed(
            () =>
                deps?.outdated?.filter((item) => item.dependents.includes(root.value ?? "")) ?? [],
        ),
    };
};

/** The open issues labelled with the project's area, aged for the list. */
const useProjectIssues = (area: ComputedRef<string>) => {
    const { t } = useI18n();
    const { shown: read } = useIssues();

    return computed(() => ({
        read: Boolean(read.value.fetchedAt),
        error: read.value.error,
        area: area.value,
        list: read.value.issues
            .filter((issue) => issue.labels.includes(area.value))
            .map((issue) => ({ ...issue, age: shortAge(issue.updatedAt, t) })),
    }));
};

/**
 * Everything a project page shows but its README, with the tabs other layers add through
 * `projectTabs`. Every read starts here and `ready` settles once the tabs' routes answer.
 */
export const useProjectPage = () => {
    const { registered, all, reads, rows: extraRows } = useProjectTabs();

    const route = useRoute("projects-name");
    const name = computed(() => String(route.params.name));

    const tab = computed(() =>
        all.some((item) => item.id === route.query.tab) ? String(route.query.tab) : "readme",
    );

    const projects = projectsArtifact()?.projects ?? [];

    const project = computed(() =>
        projects.find((candidate) => folderOf(candidate.root) === name.value),
    );

    const { coverage, outdated } = useProjectHealth(computed(() => project.value?.root));

    const extra = computed(() => {
        const index = registered.findIndex((entry) => entry.id === tab.value);
        const entry = registered[index];

        return entry ? { ...entry, items: extraRows[index]?.value[name.value] ?? [] } : null;
    });

    const issues = useProjectIssues(
        computed(() => areaLabel(project.value?.root ?? `infrastructure/${name.value}`)),
    );

    const counts = computed((): Partial<Record<string, number | string>> => ({
        coverage: coverage.value?.lines ? `${coverage.value.lines.pct}%` : undefined,
        deps: outdated.value.length,
        issues: issues.value.read && !issues.value.error ? issues.value.list.length : undefined,
        ...Object.fromEntries(
            registered.map((entry, index) => [
                entry.id,
                extraRows[index]?.value[name.value]?.length ?? 0,
            ]),
        ),
    }));

    const tabs = computed((): PageTab[] =>
        all.map((item) => ({
            label: item.label,
            to: item.id === "readme" ? route.path : `${route.path}?tab=${item.id}`,
            active: item.id === tab.value,
            count: counts.value[item.id],
        })),
    );

    return {
        name,
        tab,
        tabs,
        project,
        metric: computed(() =>
            metricsArtifact()?.projects.find((item) => item.name === project.value?.name),
        ),
        projects,
        coverage,
        outdated,
        extra,
        issues,
        ready: Promise.all(reads),
    };
};
