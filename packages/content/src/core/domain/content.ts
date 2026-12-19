export const ENTRY_RESOURCES = ["posts", "pages"] as const;

export const TERM_RESOURCES = ["categories", "tags"] as const;

/**
 * A site's own entry types and taxonomies, which an app adds by augmenting this interface:
 * `declare module "@joinery/content" { interface CustomResources { entrevista: "entry"; volumen: "term" } }`.
 * WordPress serves each at `/wp-json/wp/v2/<name>`, so a name is its REST base.
 */
// eslint-disable-next-line @typescript-eslint/no-empty-object-type -- filled by module augmentation
export interface CustomResources {}

type CustomResource<K extends "entry" | "term"> = {
    [R in keyof CustomResources]: CustomResources[R] extends K ? R : never;
}[keyof CustomResources];

/* eslint-disable @typescript-eslint/no-redundant-type-constituents -- `never` until an app augments CustomResources */
export type EntryResource = (typeof ENTRY_RESOURCES)[number] | CustomResource<"entry">;

export type TermResource = (typeof TERM_RESOURCES)[number] | CustomResource<"term">;
/* eslint-enable @typescript-eslint/no-redundant-type-constituents */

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

// Only a built-in taxonomy filters a list: the Nuxt half bounds the cache key against these at runtime
export type EntryQuery = Query & {
    term?: { resource: (typeof TERM_RESOURCES)[number]; id: string };
    author?: string;
};

/** True for a built-in entry resource only; an app's own types aren't known at runtime. */
export const isEntryResource = (
    resource: string | undefined,
): resource is (typeof ENTRY_RESOURCES)[number] =>
    ENTRY_RESOURCES.includes(resource as (typeof ENTRY_RESOURCES)[number]);

/** True for a built-in taxonomy only; an app's own aren't known at runtime. */
export const isTermResource = (
    resource: string | undefined,
): resource is (typeof TERM_RESOURCES)[number] =>
    TERM_RESOURCES.includes(resource as (typeof TERM_RESOURCES)[number]);
