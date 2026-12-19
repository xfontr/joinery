import { appEntries, locate } from "~/utils/apps";
import type { NavLink } from "~/types/NavLink";

/** The nav grouped into apps, and the app and entry the current route sits in. */
export const useHere = () => {
    const { nav }: { nav: Record<string, NavLink | undefined> } = useAppConfig();
    const route = useRoute();
    const { t } = useI18n();

    const apps = appEntries(nav, t);

    return { nav, apps, here: computed(() => locate(apps, route.path)) };
};
