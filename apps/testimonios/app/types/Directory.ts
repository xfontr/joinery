import type { DirectoryBook } from "./DirectoryBook";
import type { DirectoryPerson } from "./DirectoryPerson";

/** Every protagonist and the volumes they can be browsed by. */
export interface Directory {
    books: DirectoryBook[];
    people: DirectoryPerson[];
}
