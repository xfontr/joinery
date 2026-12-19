import type { Photo } from "./Photo";

export interface Project {
    slug: string;
    title: string;
    photos: Photo[];
}
