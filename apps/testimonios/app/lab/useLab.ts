import "./lab.css";

/** The lab page's title and D's two Google fonts. */
export const useLab = (direction: string, name: string): void => {
    useHead({
        title: `${direction} · ${name} — Laboratorio`,
        link: [
            { rel: "preconnect", href: "https://fonts.googleapis.com" },
            { rel: "preconnect", href: "https://fonts.gstatic.com", crossorigin: "" },
            {
                rel: "stylesheet",
                href: "https://fonts.googleapis.com/css2?family=Newsreader:ital,opsz,wght@0,6..72,300..700;1,6..72,300..600&family=Inter:wght@400;500;600&display=swap",
            },
        ],
    });
};

/** Folds accents and case so "suarez" finds "Suárez". */
export const fold = (text: string): string =>
    text
        .normalize("NFD")
        .replaceAll(/\p{Diacritic}/gu, "")
        .toLowerCase();
