<template>
    <UForm
        :schema
        :state
        :validate-on
        :disabled
        novalidate
        class="flex flex-col gap-8"
        @submit="emit('submit', $event.data)"
        @error="onError"
    >
        <div class="grid gap-6 md:grid-cols-2">
            <UFormField name="name" :label="$t('contactForm.name')" required eager-validation>
                <UInput v-model="state.name" autocomplete="name" size="xl" class="w-full" />
            </UFormField>
            <UFormField name="reach" :label="$t('contactForm.reach')" required eager-validation>
                <UInput v-model="state.reach" autocomplete="email" size="xl" class="w-full" />
            </UFormField>
        </div>

        <UFormField
            name="message"
            eager-validation
            :label="$t('contactForm.message')"
            :hint="$t('contactForm.optional')"
        >
            <UTextarea v-model="state.message" :rows="3" autoresize size="xl" class="w-full" />
        </UFormField>

        <div class="flex flex-col gap-5">
            <UFormField name="consent" eager-validation>
                <UCheckbox
                    v-model="state.consent"
                    :label="$t('contactForm.consent')"
                    size="xl"
                    required
                />
            </UFormField>
            <div class="flex flex-wrap items-center gap-x-6 gap-y-3">
                <UButton
                    type="submit"
                    color="secondary"
                    size="xl"
                    :loading="disabled"
                    :label="$t('contactForm.submit')"
                    class="px-8"
                />
                <I18nT keypath="contactForm.orCall" scope="global" tag="span" class="text-muted">
                    <template #phone>
                        <ULink
                            :to="site.contact.phoneHref"
                            class="inline-flex min-h-11 items-center text-highlighted underline underline-offset-4"
                        >
                            {{ site.contact.phone }}
                        </ULink>
                    </template>
                </I18nT>
            </div>
        </div>
    </UForm>
</template>

<script setup lang="ts">
import type { FormErrorEvent, FormInputEvents } from "@nuxt/ui";
import { type Contact, type ContactIssue, contactSchema } from "~/utils/contactSchema";

interface Props {
    disabled?: boolean;
}

const { disabled = false } = defineProps<Props>();
const emit = defineEmits<{ submit: [contact: Contact] }>();

const { site } = useAppConfig();
const { t } = useI18n();

const schema = contactSchema((issue: ContactIssue) => t(`contactForm.errors.${issue}`));

const state = reactive({ name: "", reach: "", message: "", consent: false });

const submitted = ref(false);
const validateOn = computed<FormInputEvents[]>(() => (submitted.value ? ["input"] : []));

const onError = async (event: FormErrorEvent): Promise<void> => {
    submitted.value = true;
    const first = event.errors[0]?.id;
    // UForm emits `error` while its own loading state still has every input disabled
    await nextTick();
    if (first) document.getElementById(first)?.focus();
};
</script>
