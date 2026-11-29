import type { Photo } from "./Photo";

export interface ScatterItem {
    photo: Photo;
    to?: string;
    title?: string;
}

/** Each band's layout as custom properties, which the scatter's media queries pick between. */
export interface ScatterStyles {
    container: Record<string, string>;
    boxes: Record<string, string>[];
}
