import type { Picture } from "#layers/catalog/shared/types/Picture";

export interface Book {
    title: string;
    cover: Picture;
    year?: string;
    to?: string;
}
