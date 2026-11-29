import type { View } from "#shared/types/View";

export const useView = async (name: () => string) => {
    const { data, error } = await useFetch<View>(() => `/api/views/${name()}`);

    if (error.value) {
        throw createError({ status: error.value.status ?? 500, fatal: import.meta.client });
    }

    return data;
};
