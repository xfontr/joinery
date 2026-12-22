import type { FormErrorWithId } from "@nuxt/ui";
import type { FieldError } from "../types/FieldError";

export const useErrorSummary = (label: (field: string) => string) => {
    const errors = ref<FieldError[]>([]);

    const list = (formErrors: readonly FormErrorWithId[]): void => {
        errors.value = formErrors
            .filter((error): error is FormErrorWithId & { id: string; name: string } =>
                Boolean(error.id && error.name),
            )
            .map(({ id, name, message }) => ({ id, label: label(name), message }));
    };

    return { errors: readonly(errors), list };
};
