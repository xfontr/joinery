import type { Photo } from "#shared/types/Photo";
import type { Project } from "#shared/types/Project";
import type { View, ViewName } from "#shared/types/View";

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

const photos = (view: string, count: number): Photo[] =>
    Array.from({ length: count }, (_, order) => photo(`${view}-${order}`, order));

const projects = (view: string, titles: string[]): Project[] =>
    titles.map((title, index) => {
        const slug = title.toLowerCase().split(" ").join("-");

        return {
            slug,
            title,
            photos: Array.from({ length: 6 }, (_, order) =>
                photo(`${view}-${slug}-${order}`, order + index, order === 0),
            ),
        };
    });

const VIEWS = {
    home: () => ({ name: "home", photos: photos("home", 8), projects: [] }),
    contact: () => ({ name: "contact", photos: photos("contact", 1), projects: [] }),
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
} as const satisfies Record<ViewName, () => View>;

export const VIEW_NAMES = Object.keys(VIEWS) as ViewName[];

export const mockView = (name: string): View | undefined =>
    VIEW_NAMES.includes(name as ViewName) ? VIEWS[name as ViewName]() : undefined;
