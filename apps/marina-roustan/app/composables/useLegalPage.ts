/** The legal page `name` in the current language, from `content/pages/<locale>/<name>.md`. */
export const useLegalPage = async (name: "legal" | "privacy") => {
    const { locale } = useI18n();

    const request = useAsyncData(`${name}-${locale.value}`, () =>
        queryCollection("pages").where("stem", "=", `pages/${locale.value}/${name}`).first(),
    );

    // Registered before the await, after which a composable has lost the Nuxt context
    useSeoMeta({
        title: () => request.data.value?.seoTitle,
        description: () => request.data.value?.description,
        ogImage: () => request.data.value?.image,
    });

    const { data: page } = await request;
    if (!page.value) throw createError({ status: 404, fatal: import.meta.client });

    return page;
};
