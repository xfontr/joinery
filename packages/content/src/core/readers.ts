import type { Resource } from "#core/domain/content";
import { ENTRY_RESOURCES, GALLERY_RESOURCES, TERM_RESOURCES } from "#core/domain/content";
import { UndefinedResourceError } from "#core/domain/errors";
import { isEntryReader } from "#core/ports/EntryReader";
import { isGalleryReader } from "#core/ports/GalleryReader";
import { isTermReader } from "#core/ports/TermReader";

const FAMILIES = [
    [isEntryReader, ENTRY_RESOURCES],
    [isTermReader, TERM_RESOURCES],
    [isGalleryReader, GALLERY_RESOURCES],
] as const;

/** The resources a provider holds, read off the reader ports it implements. */
export const resourcesOf = (provider: object): Resource[] =>
    FAMILIES.flatMap(([isReader, resources]) => (isReader(provider) ? [...resources] : []));

/** The provider as the reader `resource` needs, or a 404 naming what it does hold. */
export const readerOf = <R extends object>(
    provider: object,
    isReader: (provider: object) => provider is R,
    resource: Resource,
): R => {
    if (!isReader(provider)) throw new UndefinedResourceError(resource, resourcesOf(provider));

    return provider;
};
