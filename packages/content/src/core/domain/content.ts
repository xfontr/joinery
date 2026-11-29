export const ENTRY_RESOURCES = ["posts", "pages"] as const;

export const TERM_RESOURCES = ["categories", "tags"] as const;

export type EntryResource = (typeof ENTRY_RESOURCES)[number];

export type TermResource = (typeof TERM_RESOURCES)[number];

export const GALLERY_RESOURCES = ["galleries"] as const;

export type GalleryResource = (typeof GALLERY_RESOURCES)[number];

export type Resource = EntryResource | TermResource | GalleryResource;

export const MAX_PAGE = 1000;

export const MAX_PER_PAGE = 50;

export const DEFAULT_PER_PAGE = 10;

export const MAX_SEARCH_LENGTH = 100;

export interface RichText {
    format: "html";
    value: string;
}

export interface Asset {
    id: string;
    url: string;
    alt: string;
    width?: number;
    height?: number;
}

export interface SEO {
    title?: string;
    description?: string;
    noindex?: boolean;
}

export interface Author {
    id: string;
    slug: string;
    name: string;
    bio?: string;
    avatar?: Asset;
}

export interface Term {
    id: string;
    resource: TermResource;
    slug: string;
    name: string;
    description?: string;
    seo?: SEO;
}

export interface Entry {
    id: string;
    slug: string;
    title: string;
    excerpt?: RichText;
    body: RichText;
    wordCount?: number;
    publishedAt?: string;
    updatedAt?: string;
    image?: Asset;
    terms: Term[];
    authors: Author[];
    seo?: SEO;
    fields?: Record<string, unknown>;
}

/** A gallery's image; `alt` is keyed by locale and empty when the vendor holds none. */
export interface Photo {
    id: string;
    url: string;
    alt: Record<string, string>;
    width: number;
    height: number;
    featured: boolean;
}

export interface Album {
    id: string;
    slug: string;
    title: string;
    photos: Photo[];
}

/** Photos and albums each come in the vendor's display order. */
export interface Gallery {
    slug: string;
    photos: Photo[];
    albums: Album[];
}

export interface Page<T> {
    items: T[];
    page: number;
    perPage: number;
    total: number;
    totalPages: number;
}

export interface Query {
    page?: number;
    perPage?: number;
    slug?: string;
    search?: string;
}

export type EntryQuery = Query & {
    term?: { resource: TermResource; id: string };
    author?: string;
};

export const isEntryResource = (resource: string | undefined): resource is EntryResource =>
    ENTRY_RESOURCES.includes(resource as EntryResource);

export const isTermResource = (resource: string | undefined): resource is TermResource =>
    TERM_RESOURCES.includes(resource as TermResource);
