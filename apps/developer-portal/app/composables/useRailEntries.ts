import type { NavigationMenuItem } from "@nuxt/ui";
import type { ComputedRef } from "vue";
import { menuLabel } from "~/utils/menuLabel";
import type { MenuRow } from "~/types/MenuRow";

/** The rail's nav tree: each app, its entries with their badges, and the rows each `menu` route answers. */
export const useRailEntries = (
    figures: ComputedRef<Record<string, { badge?: { label: string; class: string } }>>,
) => {
    const { nav, apps, here } = useHere();
    const { t } = useI18n();
    const route = useRoute();

    const menus: Record<string, Ref<MenuRow[]>> = {};
    for (const [key, link] of Object.entries(nav)) {
        if (link?.menu) {
            menus[key] = useFetch<MenuRow[]>(link.menu, {
                key: `menu-${key}`,
                default: () => [],
            }).data;
        }
    }

    const holds = (row: MenuRow): boolean => row.to === route.fullPath || row.to === route.path;

    const toItem = (row: MenuRow): NavigationMenuItem => ({
        label: menuLabel(row, t),
        icon: row.icon,
        to: row.to,
        active: row.to === route.fullPath,
        badge:
            row.badge === undefined
                ? undefined
                : { label: row.badge, class: toneClass(coverageTone(row.coverage)) },
    });

    const unfoldsBelow = (entry: { key: string; to: string }): boolean =>
        here.value?.entry.key === entry.key && route.path !== entry.to;

    /** Which app and page the rail unfolds for the current route; it changes only when they do. */
    const unfolded = computed(() => {
        const entry = here.value?.app.entries.find(unfoldsBelow);
        return `${here.value?.app.id ?? ""}/${entry?.key ?? ""}`;
    });

    const menuSections = (rows: MenuRow[]): NavigationMenuItem[] =>
        (rows.find((row) => (row.children ?? []).some(holds))?.children ?? rows).map(toItem);

    const items = computed((): NavigationMenuItem[] =>
        apps.map((app) => {
            const [first] = app.entries;
            const single = app.entries.length === 1;

            return {
                label: app.label,
                icon: app.icon,
                to: first?.to,
                value: app.id,
                active: here.value?.app.id === app.id,
                defaultOpen: here.value?.app.id === app.id,
                children: single
                    ? undefined
                    : app.entries.map((entry) => {
                          const children = menuSections(menus[entry.key]?.value ?? []);

                          return {
                              label: entry.label,
                              icon: entry.icon,
                              to: entry.to,
                              value: entry.key,
                              active: here.value?.entry.key === entry.key,
                              defaultOpen: unfoldsBelow(entry),
                              badge: figures.value[entry.key]?.badge,
                              children: children.length === 0 ? undefined : children,
                          };
                      }),
            };
        }),
    );

    return { apps, menus, items, unfolded };
};
