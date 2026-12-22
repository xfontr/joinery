import type { GenreName } from "#layers/genres/shared/types/GenreName";

export const useGenre = (name: GenreName) => useRequiredFetch(`/api/genres/${name}`);
