import type { BackdropName } from "#layers/genres/shared/types/BackdropName";
import type { Photo } from "#layers/genres/shared/types/Photo";

export const useBackdrop = (name: BackdropName) =>
    useRequiredFetch<Photo[]>(`/api/backdrops/${name}`);
