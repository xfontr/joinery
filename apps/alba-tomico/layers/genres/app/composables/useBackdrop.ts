import type { BackdropName } from "#layers/genres/shared/types/BackdropName";

export const useBackdrop = (name: BackdropName) => useRequiredFetch(`/api/backdrops/${name}`);
