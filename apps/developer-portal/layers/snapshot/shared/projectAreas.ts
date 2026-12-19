/** The workspace's top folders, in the order every list shows them. */
export const PROJECT_AREAS = [
    { id: "apps", icon: "i-lucide-app-window", issuePrefix: "app" },
    { id: "packages", icon: "i-lucide-package", issuePrefix: "package" },
    { id: "infrastructure", icon: "i-lucide-server", issuePrefix: "infra" },
] as const;

/** `packages/i18n` → `packages`. */
export const areaOf = (root: string): string => root.split("/")[0] ?? root;

/** `packages/i18n` → `i18n`, which is also its `/projects/:name` segment. */
export const folderOf = (root: string): string => root.split("/").at(-1) ?? root;

/** The `app:`/`package:`/`infra:` label a project's issues are filed under, from its root. */
export const areaLabel = (root: string): string => {
    const area = PROJECT_AREAS.find(({ id }) => id === areaOf(root));

    return `${area?.issuePrefix ?? "infra"}:${folderOf(root)}`;
};
