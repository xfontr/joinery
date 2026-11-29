import type { GenreName } from "./GenreName";
import type { Photo } from "./Photo";
import type { Project } from "./Project";
import type { ScatterStyles } from "./Scatter";

export interface Genre {
    name: GenreName;
    photos: Photo[];
    projects: Project[];
    scatter?: ScatterStyles;
}
