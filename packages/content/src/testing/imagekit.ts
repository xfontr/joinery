import { http, HttpResponse, type HttpHandler } from "msw";
import { FILES_PATH, PAGE_LIMIT } from "#core/adapters/providers/imagekit/ImageKitApi";
import { FEATURED_TAG } from "#core/adapters/providers/imagekit/ImageKitMappers";
import type {
    ImageKitFile,
    ImageKitFolder,
    ImageKitItem,
} from "#core/adapters/providers/imagekit/ImageKitApi";
import type { Album, Gallery, Photo } from "#core/domain/content";

// Named by position so the provider's sort restores the order, and listed backwards to make it sort
const toFiles = (photos: Photo[], folderPath: string): ImageKitFile[] => {
    const files = photos.map((photo, index): ImageKitFile => {
        const name = `${String(index + 1).padStart(2, "0")}.jpg`;

        return {
            type: "file",
            fileId: photo.id,
            name,
            filePath: `${folderPath}/${name}`,
            url: photo.url,
            fileType: "image",
            width: photo.width,
            height: photo.height,
            tags: photo.featured ? [FEATURED_TAG] : null,
            customMetadata: photo.alt,
        };
    });

    files.reverse();

    return files;
};

const toFolder = (name: string, folderPath: string, folderId: string): ImageKitFolder => ({
    type: "folder",
    folderId,
    name,
    folderPath,
});

const albumFolder = (gallery: Gallery, album: Album, index: number): ImageKitFolder => {
    const name = `${index + 1}-${album.title.replaceAll(" ", "-")}`;

    return toFolder(name, `/${gallery.slug}/${name}`, album.id);
};

const toTree = (galleries: Gallery[]): Map<string, ImageKitItem[]> => {
    const tree = new Map<string, ImageKitItem[]>([
        ["/", galleries.map(({ slug }) => toFolder(slug, `/${slug}`, `gallery-${slug}`))],
    ]);

    for (const gallery of galleries) {
        const folders = gallery.albums.map((album, index) => albumFolder(gallery, album, index));
        folders.reverse();

        tree.set(`/${gallery.slug}`, [...toFiles(gallery.photos, `/${gallery.slug}`), ...folders]);

        gallery.albums.forEach((album, index) => {
            const { folderPath } = albumFolder(gallery, album, index);

            tree.set(folderPath, toFiles(album.photos, folderPath));
        });
    }

    return tree;
};

const ofType = (item: ImageKitItem, type: string): boolean => type === "all" || item.type === type;

/** MSW handlers that serve domain galleries as ImageKit's folders and files under `/files`. */
export const imagekitHandlers = (baseURL: string, galleries: Gallery[]): HttpHandler[] => {
    const tree = toTree(galleries);

    return [
        http.get(`${baseURL}${FILES_PATH}`, ({ request }) => {
            if (!request.headers.get("authorization")?.startsWith("Basic ")) {
                return HttpResponse.json(
                    { message: "Your request is missing credentials." },
                    { status: 401 },
                );
            }

            const query = new URL(request.url).searchParams;
            const limit = Number(query.get("limit") ?? PAGE_LIMIT);
            const skip = Number(query.get("skip") ?? 0);

            if (limit > PAGE_LIMIT) {
                return HttpResponse.json(
                    { message: "Maximum value of limit parameter is 1000." },
                    { status: 400 },
                );
            }

            // ImageKit lists a folder that doesn't exist as an empty one, and only files by default
            const items = (tree.get(query.get("path") ?? "/") ?? []).filter((item) =>
                ofType(item, query.get("type") ?? "file"),
            );

            return HttpResponse.json(items.slice(skip, skip + limit));
        }),
    ];
};
