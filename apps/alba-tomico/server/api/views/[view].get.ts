import type { ScatteredViewName } from "#shared/types/View";

const SEEDS = { editorial: 1, "still-life": 2 } as const satisfies Record<
    ScatteredViewName,
    number
>;

export default defineEventHandler((event) => {
    const view = mockView(getRouterParam(event, "view") ?? "");

    if (!view) throw createError({ status: 404 });
    if (!isScattered(view.name)) return view;

    const photos = scatterItems(view).map(({ photo }) => photo);

    return { ...view, scatter: scatterStyles(photos, SEEDS[view.name]) };
});
