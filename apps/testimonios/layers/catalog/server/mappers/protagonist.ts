import type { Protagonist } from "#layers/catalog/shared/types/Protagonist";

const HONORIFICS = new Set([
    "sr",
    "sra",
    "srta",
    "dr",
    "dra",
    "d",
    "dña",
    "excmo",
    "excma",
    "ilmo",
    "ilma",
    "il·lm",
    "il·lma",
    "hble",
    "mn",
]);

const PARTICLES = new Set([
    "i",
    "y",
    "de",
    "del",
    "la",
    "las",
    "los",
    "el",
    "da",
    "dos",
    "van",
    "von",
]);

const isHonorific = (word: string): boolean =>
    HONORIFICS.has(word.toLowerCase().replace(/\.$/, ""));

// A dash, or a full stop closing a word too long to be an initial or an abbreviation, before a capital
const endsName = (word: string, next: string | undefined): boolean =>
    word === "–" ||
    word === "-" ||
    (word.endsWith(".") && word.length > 3 && /^\p{Lu}/u.test(next ?? ""));

const isShouted = (name: string): boolean =>
    name.split(/\s+/).every((word) => word.length <= 2 || word === word.toUpperCase());

const capitalise = (word: string): string =>
    word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();

const toTitleCase = (name: string): string =>
    name
        .split(/\s+/)
        .map((word, index) => {
            const lower = word.toLowerCase();

            if (index > 0 && PARTICLES.has(lower)) return lower;

            const elided = /^([dl])['’](.+)$/u.exec(lower);

            if (elided) return `${elided[1]}’${capitalise(elided[2] ?? "")}`;

            return word.split("-").map(capitalise).join("-");
        })
        .join(" ");

/** Splits a WordPress title into who it names, the honorific before them and the role after them. */
export const toProtagonist = (title: string): Protagonist => {
    const words = title.split(/\s+/).filter(Boolean);

    const honorifics = words.slice(
        0,
        words.findIndex((word) => !isHonorific(word)),
    );

    const rest = words.slice(honorifics.length);
    const end = rest.findIndex((word, index) => endsName(word, rest[index + 1]));
    const nameEnd = /^[–-]$/.test(rest[end] ?? "") ? end : end + 1;

    const name = rest
        .slice(0, end === -1 ? rest.length : nameEnd)
        .join(" ")
        .replace(/[.,]$/, "");

    const role = end === -1 ? "" : rest.slice(end + 1).join(" ");

    return {
        name: isShouted(name) ? toTitleCase(name) : name,
        honorific: honorifics.join(" ") || undefined,
        role: role.replace(/\.$/, "") || undefined,
    };
};
