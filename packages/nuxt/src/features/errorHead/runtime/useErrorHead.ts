import { useHead, useNuxtApp } from "#app";

interface I18n {
    t: (key: string, values: Record<string, unknown>) => string;
}

/** Titles an error page `error.head` and keeps it out of the index, over any page's own head. */
export const useErrorHead = (status: () => number | undefined): void => {
    const { $i18n } = useNuxtApp() as unknown as { $i18n: I18n };

    useHead(
        {
            title: () => $i18n.t("error.head", { status: status() }),
            meta: [{ name: "robots", content: "noindex" }],
        },
        { tagPriority: "high" },
    );
};
