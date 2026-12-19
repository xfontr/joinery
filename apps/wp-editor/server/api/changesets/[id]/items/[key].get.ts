import type { ItemKey } from "../../../../../shared/types/ItemKey.ts";

export default defineEventHandler((event) =>
    refusing(async () => {
        const id = getRouterParam(event, "id")!;
        const key = getRouterParam(event, "key") as ItemKey;
        const item = await useStore(event).readItem(id, key);

        if (!item) throw createError({ statusCode: 404, message: `No ${key} in ${id}.` });

        return item;
    }),
);
