/**
 * Filters kept in the URL, so a link can land on them. They apply once the page has hydrated:
 * a prerendered page is built without its query, and reading it sooner would mismatch.
 */
export const useQueryState = <K extends string>(keys: readonly K[]) => {
    const route = useRoute();
    const router = useRouter();
    const ready = ref(!useNuxtApp().isHydrating);

    onMounted(() => {
        ready.value = true;
    });

    const state = computed(
        () =>
            Object.fromEntries(
                keys.map((key) => {
                    const value = route.query[key];

                    return [
                        key,
                        ready.value && typeof value === "string" && value ? value : undefined,
                    ];
                }),
            ) as Partial<Record<K, string>>,
    );

    const set = (patch: Partial<Record<K, string | undefined>>): Promise<unknown> =>
        router.replace({
            query: Object.fromEntries(
                Object.entries({ ...route.query, ...patch }).filter(([, value]) => value),
            ),
        });

    return { state, set };
};
