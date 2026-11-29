import type { Photo } from "./Photo";
import type { Project } from "./Project";
import type { ScatterStyles } from "./Scatter";

export type ViewName = "home" | "contact" | "work" | "editorial" | "travel" | "still-life";

export type ScatteredViewName = Extract<ViewName, "editorial" | "still-life">;

export interface View {
    name: ViewName;
    photos: Photo[];
    projects: Project[];
    scatter?: ScatterStyles;
}
