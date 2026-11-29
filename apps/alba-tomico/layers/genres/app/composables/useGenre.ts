import type { Genre } from "../../shared/types/Genre";
import type { GenreName } from "../../shared/types/GenreName";

export const useGenre = (name: GenreName) => useRequiredFetch<Genre>(`/api/genres/${name}`);
