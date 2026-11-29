import type { Entry, EntryResource, Gallery, Page, Term, TermResource } from "#core/domain/content";
import { GALLERY_RESOURCES } from "#core/domain/content";
import { NotFoundError, UndefinedResourceError } from "#core/domain/errors";
import ContentProvider from "#core/ports/ContentProvider";
import { FILES_PATH, PAGE_LIMIT } from "./ImageKitConfigs";
import { toAlbum, toFolders, toPhotos } from "./ImageKitHelpers";
import type { ImageKitItem } from "./ImageKitTypes";

export interface ImageKitProviderOptions {
    privateKey: string;
}

/** A top-level folder is a gallery, its files the photos and its subfolders the albums. */
class ImageKitProvider extends ContentProvider<ImageKitProviderOptions> {
    protected override configProblems(): string[] {
        return this.options?.privateKey?.trim() ? [] : ["options.privateKey is empty"];
    }

    override listEntries(resource: EntryResource): Promise<Page<Entry>> {
        return Promise.reject(new UndefinedResourceError(resource, GALLERY_RESOURCES));
    }

    override listTerms(resource: TermResource): Promise<Page<Term>> {
        return Promise.reject(new UndefinedResourceError(resource, GALLERY_RESOURCES));
    }

    // ImageKit lists a missing folder as an empty one, so the root says whether it exists
    override async getGallery(slug: string): Promise<Gallery> {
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

        const { data } = await this.http.get<ImageKitItem[]>(FILES_PATH, {
            headers: { Authorization: `Basic ${credentials}` },
            query: { path, type: "all", limit: PAGE_LIMIT, skip },
        });

        const page = Array.isArray(data) ? data : [];

        if (page.length < PAGE_LIMIT) return page;

        return [...page, ...(await this.listFolder(path, skip + PAGE_LIMIT))];
    }
}

export default ImageKitProvider;
