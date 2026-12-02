import type { Entry, EntryQuery, EntryResource, Page } from "#core/domain/content";

export interface EntryReader {
    listEntries(resource: EntryResource, query?: EntryQuery): Promise<Page<Entry>>;
    getEntry(resource: EntryResource, slug: string): Promise<Entry>;
}

export const isEntryReader = (provider: object): provider is EntryReader =>
    typeof (provider as Partial<EntryReader>).listEntries === "function" &&
    typeof (provider as Partial<EntryReader>).getEntry === "function";
