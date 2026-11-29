import type { Photo } from "./Photo";
import type { Project } from "./Project";

export type ViewName = "home" | "contact" | "work" | "editorial" | "travel" | "still-life";

export interface View {
    name: ViewName;
    photos: Photo[];
    projects: Project[];
}
