import type { Gallery } from "#core/domain/content";
import { GALLERY_RESOURCES } from "#core/domain/content";
import { NotFoundError } from "#core/domain/errors";
import ContentProvider from "#core/ports/ContentProvider";
import type { ImageKitItem } from "#core/adapters/providers/imagekit/ImageKitApi";
import { FILES_PATH, PAGE_LIMIT } from "#core/adapters/providers/imagekit/ImageKitApi";
import { toAlbum, toFolders, toPhotos } from "#core/adapters/providers/imagekit/ImageKitMappers";

export interface ImageKitProviderOptions {
    privateKey: string;
}

/** A top-level folder is a gallery, its files the photos and its subfolders the albums. */
class ImageKitProvider extends ContentProvider<ImageKitProviderOptions> {
    readonly resources = GALLERY_RESOURCES;

    protected override configProblems(): string[] {
        return this.options?.privateKey?.trim() ? [] : ["options.privateKey is empty"];
    }

    // ImageKit lists a missing folder as an empty one, so the root says whether it exists
    public override async getGallery(slug: string): Promise<Gallery> {
        const [root, items] = await Promise.all([
            this.listFolder("/"),
            this.listFolder(`/${slug}`),
        ]);

        if (!root.some((item) => item.type === "folder" && item.name === slug)) {
            throw new NotFoundError("galleries", slug);
        }

        const albums = await Promise.all(
            toFolders(items).map(async (folder) =>
                toAlbum(folder, await this.listFolder(folder.folderPath)),
            ),
        );

        return { slug, photos: toPhotos(items), albums };
    }

    private async listFolder(path: string, skip = 0): Promise<ImageKitItem[]> {
        const credentials = btoa(`${this.options.privateKey}:`);

        const { data: page } = await this.http.get<ImageKitItem[]>(FILES_PATH, {
            headers: { Authorization: `Basic ${credentials}` },
            query: { path, type: "all", limit: PAGE_LIMIT, skip },
        });

        if (page.length < PAGE_LIMIT) return page;

        return [...page, ...(await this.listFolder(path, skip + PAGE_LIMIT))];
    }
}

export default ImageKitProvider;
