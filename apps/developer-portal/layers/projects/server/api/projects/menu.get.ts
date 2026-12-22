import { defineEventHandler } from "h3";
import type { MetricsArtifact } from "#layers/snapshot/shared/types/MetricsArtifact.ts";
import type { ProjectsArtifact } from "#layers/snapshot/shared/types/ProjectsArtifact.ts";
import { PROJECT_AREAS, areaOf, folderOf } from "#layers/snapshot/shared/projectAreas.ts";
import { readArtifact } from "#layers/snapshot/server/utils/store.ts";

/** The sidebar's submenu: each kind with its count, holding its projects with their line coverage. */
export default defineEventHandler(async () => {
    const [projects, metrics] = await Promise.all([
        readArtifact<ProjectsArtifact>("projects"),
        readArtifact<MetricsArtifact>("metrics"),
    ]);

    const nodes = (projects?.projects ?? []).toSorted((a, b) => a.root.localeCompare(b.root));

    const coverage = new Map(
        (metrics?.projects ?? []).map((project) => [project.root, project.coverageLinesPct]),
    );

    const kinds = PROJECT_AREAS.map((area) => {
        const members = nodes.filter((node) => areaOf(node.root) === area.id);

        return {
            labelKey: `app.menu.kinds.${area.id}`,
            icon: area.icon,
            to: `/projects?kind=${area.id}`,
            badge: String(members.length),
            children: members.map((node) => {
                const folder = folderOf(node.root);
                const pct = coverage.get(node.root) ?? null;

                return {
                    label: folder,
                    icon: area.icon,
                    to: `/projects/${folder}`,
                    badge: pct === null ? "—" : `${Math.round(pct)}%`,
                    coverage: pct,
                };
            }),
        };
    }).filter((kind) => kind.children.length > 0);

    return [
        {
            labelKey: "app.menu.allProjects",
            icon: "i-lucide-layers",
            to: "/projects",
            badge: String(nodes.length),
        },
        ...kinds,
    ];
});
