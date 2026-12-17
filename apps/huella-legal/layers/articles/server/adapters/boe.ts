const BASE_URL = "https://www.boe.es/datosabiertos/api/legislacion-consolidada/id";

/** One article of a law as BOE's XML, with every wording it has had. https://www.boe.es/datosabiertos/ */
export const readLawArticle = (boeId: string, anchor: string): Promise<string> =>
    $fetch<string>(`${BASE_URL}/${boeId}/texto/bloque/${encodeURIComponent(anchor)}`, {
        headers: { Accept: "application/xml" },
        responseType: "text",
    }).catch((cause: { statusCode?: number }) => {
        if (cause.statusCode === 404)
            throw createError({ statusCode: 404, statusMessage: "Law article not found", cause });

        throw createError({ statusCode: 502, statusMessage: "BOE is unavailable", cause });
    });
