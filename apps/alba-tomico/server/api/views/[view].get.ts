export default defineEventHandler((event) => {
    const view = mockView(getRouterParam(event, "view") ?? "");

    if (!view) throw createError({ status: 404 });

    return view;
});
