// Marks the middleware's own request for the rendition, so it reaches IPX instead of looping
const FILLING = "x-rendition-fill";

/** In dev, keeps every IPX rendition on disk, so a picture is cut from its WordPress original once. */
export default defineEventHandler(async (event) => {
    if (!import.meta.dev || !event.path.startsWith("/_ipx/") || getRequestHeader(event, FILLING)) {
        return;
    }

    const storage = useStorage("cache:renditions");
    const key = event.path.replace(/[^\w.-]/g, "_");
    const cached = await storage.getItemRaw<Uint8Array>(key);

    if (cached) {
        setResponseHeader(
            event,
            "content-type",
            (await storage.getItem<string>(`${key}.type`)) ?? "",
        );

        return cached;
    }

    try {
        const response = await $fetch.raw<ArrayBuffer>(event.path, {
            headers: { [FILLING]: "1" },
            responseType: "arrayBuffer",
        });

        const body = new Uint8Array(response._data ?? new ArrayBuffer(0));
        const type = response.headers.get("content-type") ?? "";

        await storage.setItemRaw(key, body);
        await storage.setItem(`${key}.type`, type);
        setResponseHeader(event, "content-type", type);

        return body;
        // eslint-disable-next-line joinery/no-silent-catch -- a failed fill falls through to IPX, which answers with its own error
    } catch {
        return;
    }
});
