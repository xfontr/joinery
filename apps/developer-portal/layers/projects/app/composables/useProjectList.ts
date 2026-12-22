import { PROJECT_AREAS, areaOf, folderOf } from "#layers/snapshot/shared/projectAreas.ts";
import type { ProjectRow } from "#layers/projects/app/types/ProjectRow.ts";

type KindId = "all" | (typeof PROJECT_AREAS)[number]["id"];

const KINDS: KindId[] = ["all", ...PROJECT_AREAS.map(({ id }) => id)];

/** Every catalog project as a table row, sorted by root; `ready` settles once the catalog loads. */
const useProjectRows = () => {
    const { t } = useI18n();
    const { projects, metricFor, readmeFor, ready } = useCatalog();

    const rows = computed(() =>
        projects
            .map((project): ProjectRow => {
                const metric = metricFor(project);
                const version = metric?.currentVersion ?? null;
                const unreleased = metric?.unreleasedCommits ?? 0;
                const lines = metric?.coverageLinesPct ?? null;
                const usedBy = project.dependedOnBy.length;

                return {
                    name: project.name,
                    root: project.root,
                    to: `/projects/${folderOf(project.root)}`,
                    kind: areaOf(project.root),
                    description: readmeFor(project)?.description ?? "",
                    version,
                    unreleased,
                    recent: metric?.commitsLastTwoWeeks ?? null,
                    specs: metric?.specs ?? null,
                    lines,
                    linesLabel: dash(lines, "%"),
                    tone: toneClass(coverageTone(lines)),
                    usedBy,
                    compact: [
                        version,
                        unreleased ? t("projects.row.unreleased", { count: unreleased }) : null,
                        t("projects.row.usedBy", { count: usedBy }),
                    ]
                        .filter(Boolean)
                        .join(" · "),
                };
            })
            .toSorted((a, b) => a.root.localeCompare(b.root)),
    );

    return { rows, ready };
};

/** The catalog as table rows, narrowed by the `kind` query and a search; `ready` settles on load. */
export const useProjectList = () => {
    const route = useRoute();
    const { t } = useI18n();
    const filter = computed<KindId>(() => KINDS.find((kind) => kind === route.query.kind) ?? "all");

    const current = computed(() => ({
        id: filter.value,
        label: t(`projects.kinds.${filter.value}`),
    }));

    const crumbs = computed(() =>
        filter.value === "all"
            ? []
            : [{ label: t("projects.crumb"), to: "/projects" }, { label: filter.value }],
    );

    const search = ref("");
    const { rows, ready } = useProjectRows();

    const shown = computed(() =>
        rows.value.filter(
            (row) =>
                (filter.value === "all" || row.kind === filter.value) &&
                row.name.toLowerCase().includes(search.value.toLowerCase()),
        ),
    );

    const groups = computed(() =>
        PROJECT_AREAS.map(({ id }) => ({
            id,
            label: t(`projects.kinds.${id}`),
            rows: shown.value.filter((row) => row.kind === id),
        })).filter((group) => group.rows.length > 0),
    );

    return { filter, current, crumbs, search, shown, groups, ready };
};
