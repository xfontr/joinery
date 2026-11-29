import type { Album, Photo } from "#core/domain/content";
import { FEATURED_TAG } from "#core/adapters/providers/imagekit/ImageKitConfigs";
import type {
    ImageKitFile,
    ImageKitFolder,
    ImageKitItem,
} from "#core/adapters/providers/imagekit/ImageKitTypes";

type ImageKitPhoto = ImageKitFile & { width: number; height: number };

const UNNUMBERED = -1;

const NUMBER_PREFIX = /^\s*\d+\s*-/;

const withoutExtension = (name: string): string => name.replace(/\.[^.]*$/, "");

/** The integer before a name's first hyphen, so `00` is 0 and `16_08_2023` is unnumbered. */
export const orderOf = (name: string): number => {
    const lead = name.split("-")[0]!.trim();

    return /^\d+$/.test(lead) ? Number(lead) : UNNUMBERED;
};

// `sort` is stable, so ties and unnumbered names keep the order ImageKit listed them in
const byOrder = <T>(items: T[], nameOf: (item: T) => string): T[] =>
    items
        .map((item) => ({ item, order: orderOf(nameOf(item)) }))
        .sort((a, b) => a.order - b.order)
        .map(({ item }) => item);

export const toTitle = (name: string): string =>
    name.replace(NUMBER_PREFIX, "").replaceAll("-", " ").replaceAll(/\s+/g, " ").trim();

/** The old site's project URL: the title lower-cased, each space a hyphen. */
export const toAlbumSlug = (title: string): string => title.toLowerCase().replaceAll(" ", "-");

const toAlt = (metadata: ImageKitFile["customMetadata"]): Photo["alt"] =>
    Object.fromEntries(
        Object.entries(metadata ?? {}).flatMap(([locale, alt]) =>
            typeof alt === "string" && alt.trim() ? [[locale, alt.trim()]] : [],
        ),
    );

const isPhoto = (item: ImageKitItem): item is ImageKitPhoto =>
    item.type === "file" && item.fileType === "image" && !!item.width && !!item.height;

const isFolder = (item: ImageKitItem): item is ImageKitFolder => item.type === "folder";

export const toPhotos = (items: ImageKitItem[]): Photo[] =>
    byOrder(items.filter(isPhoto), (file) => withoutExtension(file.name)).map((file) => ({
        id: file.fileId,
        url: file.url,
        alt: toAlt(file.customMetadata),
        width: file.width,
        height: file.height,
        featured: !!file.tags?.includes(FEATURED_TAG),
    }));

export const toFolders = (items: ImageKitItem[]): ImageKitFolder[] =>
    byOrder(items.filter(isFolder), (folder) => folder.name);

export const toAlbum = (folder: ImageKitFolder, items: ImageKitItem[]): Album => {
    const title = toTitle(folder.name);

    return { id: folder.folderId, slug: toAlbumSlug(title), title, photos: toPhotos(items) };
};
