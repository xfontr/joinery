import type { BackdropName } from "../../shared/types/BackdropName";
import type { Photo } from "../../shared/types/Photo";

export const useBackdrop = (name: BackdropName) =>
    useRequiredFetch<Photo[]>(`/api/backdrops/${name}`);
