import type { FormError, FormErrorEvent } from "@nuxt/ui";
import type { Ref } from "vue";

interface ValidatedForm {
    errors: FormError[];
    validate: (options: { silent: true }) => Promise<unknown>;
}

/**
 * Nothing validates before the first submit, since an error rendered on blur moves the button under
 * the pointer; once one has failed, every edit revalidates the whole form.
 */
export const useInterestFormValidation = (
    form: Readonly<Ref<ValidatedForm | null>>,
    state: object,
    list: (errors: FormError[]) => void,
    onEdit: () => void,
) => {
    const failed = ref(false);

    const onError = (event: FormErrorEvent): void => {
        failed.value = true;
        list(event.errors);
    };

    const reset = (): void => {
        failed.value = false;
        list([]);
    };

    watch(
        () => state,
        () => {
            onEdit();
            if (failed.value) void form.value?.validate({ silent: true });
        },
        { deep: true },
    );

    watch(
        () => form.value?.errors,
        (current) => {
            if (failed.value) list(current ?? []);
        },
    );

    return { onError, reset };
};
