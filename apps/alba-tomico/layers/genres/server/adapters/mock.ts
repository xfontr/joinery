import type { Photo } from "../../shared/types/Photo";
import type { Project } from "../../shared/types/Project";
import type { BackdropName } from "../../shared/types/BackdropName";
import type { Genre } from "../../shared/types/Genre";
import type { GenreName } from "../../shared/types/GenreName";

const SIZES: [number, number][] = [
    [1200, 1600],
    [1600, 1200],
    [1200, 1500],
    [1400, 1400],
];

// The live project covers are all 5:7 portraits
const COVER: [number, number] = [1000, 1400];

const photo = (seed: string, order: number, featured = false): Photo => {
    const [width, height] = featured ? COVER : SIZES[order % SIZES.length]!;

    return {
        src: `/mock-photos/${seed}.svg?w=${width}&h=${height}`,
        alt: "Photography by Alba Tomico",
        width,
        height,
        featured,
    };
};

const photos = (folder: string, count: number): Photo[] =>
    Array.from({ length: count }, (_, order) => photo(`${folder}-${order}`, order));

const projects = (genre: string, titles: string[]): Project[] =>
    titles.map((title, index) => {
        const slug = title.toLowerCase().replaceAll(" ", "-");

        return {
            slug,
            title,
            photos: Array.from({ length: 6 }, (_, order) =>
                photo(`${genre}-${slug}-${order}`, order + index, order === 0),
            ),
        };
    });

const BACKDROPS = {
    home: () => photos("home", 8),
    contact: () => photos("contact", 1),
} as const satisfies Record<BackdropName, () => Photo[]>;

const GENRES = {
    travel: () => ({ name: "travel", photos: photos("travel", 24), projects: [] }),
    "still-life": () => ({ name: "still-life", photos: photos("still-life", 14), projects: [] }),
    work: () => ({
        name: "work",
        photos: [],
        projects: projects("work", [
            "Vogue Italia",
            "Zara SS25",
            "Mango Studio",
            "Nude Project",
            "Lola Casademunt",
            "Bimba y Lola",
        ]),
    }),
    editorial: () => ({
        name: "editorial",
        photos: [],
        projects: projects("editorial", [
            "Salt",
            "Blue Hour",
            "Second Skin",
            "Paper Moon",
            "Siesta",
        ]),
    }),
} as const satisfies Record<GenreName, () => Genre>;

export const mockGenre = (name: string): Genre | undefined =>
    Object.hasOwn(GENRES, name) ? GENRES[name as GenreName]() : undefined;

export const mockBackdrop = (name: string): Photo[] | undefined =>
    Object.hasOwn(BACKDROPS, name) ? BACKDROPS[name as BackdropName]() : undefined;
