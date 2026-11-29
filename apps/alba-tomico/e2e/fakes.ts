import { fakeAlbum, fakeGallery, fakePhoto } from "@joinery/content/testing";
import type { Gallery, Photo } from "@joinery/content";

/** Nothing listens here: the preloaded handlers answer it inside the process that asks. */
export const IMAGEKIT_URL = "http://localhost/imagekit";

const SIZES: [number, number][] = [
    [1200, 1600],
    [1600, 1200],
    [1200, 1500],
    [1400, 1400],
];

// The live project covers are all 5:7 portraits
const COVER: [number, number] = [1000, 1400];

const GREYS = ["#1c1c1c", "#2e2e2e", "#454545", "#5c5c5c", "#767676", "#8f8f8f"];

// A data URL, which `@nuxt/image` passes through untouched, so no page asks a host for it
const grey = (width: number, height: number, order: number): string =>
    `data:image/svg+xml,${encodeURIComponent(
        `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><rect width="100%" height="100%" fill="${GREYS[order % GREYS.length]}"/></svg>`,
    )}`;

// Every photo distinct, since a page keys its photos by URL
let drawn = 0;

const photo = (order: number, featured = false): Photo => {
    const [width, height] = featured ? COVER : SIZES[order % SIZES.length]!;

    return fakePhoto({ url: grey(width, height, drawn++), alt: {}, width, height, featured });
};

const photos = (count: number): Photo[] =>
    Array.from({ length: count }, (_, order) => photo(order));

const projects = (titles: string[]) =>
    titles.map((title, index) =>
        fakeAlbum({
            title,
            photos: Array.from({ length: 6 }, (_, order) => photo(order + index, order === 0)),
        }),
    );

/** The account's six folders, as the provider reads them. */
export const GALLERIES: Gallery[] = [
    fakeGallery({ slug: "home", photos: photos(8) }),
    fakeGallery({ slug: "contact", photos: photos(1) }),
    fakeGallery({ slug: "travel", photos: photos(24) }),
    fakeGallery({ slug: "still-life", photos: photos(14) }),
    fakeGallery({
        slug: "work",
        photos: [],
        albums: projects([
            "Vogue Italia",
            "Zara SS25",
            "Mango Studio",
            "Nude Project",
            "Lola Casademunt",
            "Bimba y Lola",
        ]),
    }),
    fakeGallery({
        slug: "editorial",
        photos: [],
        albums: projects(["Salt", "Blue Hour", "Second Skin", "Paper Moon", "Siesta"]),
    }),
];
