/** The project whose cover and first photo the next page change carries into each other. */
export const useCarriedCover = () => useState<string | null>("carried-cover", () => null);

/** The view-transition name for the cover or first photo of the project at `path`, when carried. */
export const carriedStyle = (path: string, carried: string | null) =>
    path === carried ? { viewTransitionName: "cover" } : undefined;
