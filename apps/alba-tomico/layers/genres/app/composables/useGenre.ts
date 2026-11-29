import type { Genre } from "#layers/genres/shared/types/Genre";
import type { GenreName } from "#layers/genres/shared/types/GenreName";

export const useGenre = (name: GenreName) => useRequiredFetch<Genre>(`/api/genres/${name}`);
