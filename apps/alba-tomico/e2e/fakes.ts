import { fakeAlbum, fakeGallery, fakePhoto } from "@joinery/content/testing";
import type { Gallery, Photo } from "@joinery/content";

/** Nothing listens here: the preloaded handlers answer it inside the process that asks. */
export const IMAGEKIT_URL = "http://localhost/imagekit";

// Renditions of live photos, 1000 px wide, served from `public/fakes/` by the app itself
const FILES: [file: string, height: number][] = [
    ["01.jpg", 714],
    ["02.jpg", 1400],
    ["03.jpg", 1400],
    ["04.jpg", 1500],
    ["05.jpg", 1400],
    ["06.jpg", 1400],
    ["07.jpg", 1499],
    ["08.jpg", 1400],
    ["09.jpg", 1493],
    ["10.jpg", 1400],
    ["11.jpg", 1500],
    ["12.jpg", 1500],
];

// The live project covers are all 5:7 portraits
const COVERS = FILES.filter(([, height]) => height === 1400);

// Every photo distinct, since a page keys its photos by URL
let drawn = 0;

const photo = (order: number, featured = false): Photo => {
    const pool = featured ? COVERS : FILES;
    const [file, height] = pool[order % pool.length]!;

    return fakePhoto({
        url: `/fakes/${file}?n=${drawn++}`,
        alt: {},
        width: 1000,
        height,
        featured,
    });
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
