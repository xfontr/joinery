import { changelogRoot } from "#layers/projects/app/utils/changelogs.ts";
import { folderOf } from "#layers/snapshot/shared/projectAreas.ts";

/** Every changelog, the one the `project` query names and the release metrics beside them; `ready` settles on load. */
export const useChangelogs = () => {
    const list = useAsyncData(
        "changelogs",
        () =>
            queryCollection("docs")
                .where("path", "LIKE", "%/CHANGELOG")
                .select("path", "title")
                .all(),
        { default: () => [] },
    );

    const changelogs = list.data;

    const route = useRoute();

    const selected = computed(() => {
        const asked = changelogs.value.find(
            ({ path }) => folderOf(changelogRoot(path)) === route.query.project,
        );

        return (asked ?? changelogs.value[0])?.path ?? null;
    });

    const content = useAsyncData(
        () => `changelog-${selected.value ?? "none"}`,
        () =>
            selected.value === null
                ? Promise.resolve(null)
                : queryCollection("docs").path(selected.value).first(),
        { watch: [selected] },
    );

    const metrics = metricsArtifact();

    return {
        changelogs,
        selected,
        page: content.data,
        projects: metrics?.projects ?? [],
        sinceRelease: metrics?.commitsSinceLastRelease ?? null,
        conventional: metrics?.conventionalCommitRate ?? null,
        ready: Promise.all([list, content]),
    };
};
