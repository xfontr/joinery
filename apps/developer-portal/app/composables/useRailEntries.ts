import type { NavigationMenuItem } from "@nuxt/ui";
import type { ComputedRef } from "vue";
import { menuLabel } from "~/utils/menuLabel";
import type { MenuRow } from "~/types/MenuRow";

/** The rows of every nav entry that names a `menu` route, fetched once per entry. */
const useMenus = (nav: ReturnType<typeof useHere>["nav"]): Record<string, Ref<MenuRow[]>> => {
    const menus: Record<string, Ref<MenuRow[]>> = {};

    for (const [key, link] of Object.entries(nav)) {
        if (link?.menu) {
            menus[key] = useFetch<MenuRow[]>(link.menu, {
                key: `menu-${key}`,
                default: () => [],
            }).data;
        }
    }

    return menus;
};

/** A menu's rows as rail items: the section holding the current route, or the top level. */
const useMenuSections = () => {
    const { t } = useI18n();
    const route = useRoute();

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

    return (rows: MenuRow[]): NavigationMenuItem[] =>
        (rows.find((row) => (row.children ?? []).some(holds))?.children ?? rows).map(toItem);
};

/** The rail's nav tree: each app, its entries with their badges, and the rows each `menu` route answers. */
export const useRailEntries = (
    figures: ComputedRef<Record<string, { badge?: { label: string; class: string } }>>,
) => {
    const { nav, apps, here } = useHere();
    const route = useRoute();
    const menus = useMenus(nav);
    const menuSections = useMenuSections();

    const unfoldsBelow = (entry: { key: string; to: string }): boolean =>
        here.value?.entry.key === entry.key && route.path !== entry.to;

    /** Which app and page the rail unfolds for the current route; it changes only when they do. */
    const unfolded = computed(() => {
        const entry = here.value?.app.entries.find(unfoldsBelow);

        return `${here.value?.app.id ?? ""}/${entry?.key ?? ""}`;
    });

    const entryItem = (entry: (typeof apps)[number]["entries"][number]): NavigationMenuItem => {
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
    };

    const items = computed((): NavigationMenuItem[] =>
        apps.map((app) => ({
            label: app.label,
            icon: app.icon,
            to: app.entries[0]?.to,
            value: app.id,
            active: here.value?.app.id === app.id,
            defaultOpen: here.value?.app.id === app.id,
            children: app.entries.length === 1 ? undefined : app.entries.map(entryItem),
        })),
    );

    return { apps, menus, items, unfolded };
};
