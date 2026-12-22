import type { DirectoryBook } from "./DirectoryBook";

export interface ShelfBook extends DirectoryBook {
    people: number;
    /** A couple of the best-known people inside, to say who the book holds at a glance. */
    names: string[];
}
