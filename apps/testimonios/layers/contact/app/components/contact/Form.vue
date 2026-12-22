<template>
    <FormSuccessPanel v-if="status === 'success'" :title="$t('contactForm.success.title')" :level>
        {{ $t("contactForm.success.description") }}
    </FormSuccessPanel>
    <FormChallenge v-else v-slot="{ challenge }">
        <UForm
            ref="form"
            :schema
            :state
            :validate-on
            :disabled="submitting"
            :aria-busy="submitting"
            novalidate
            class="flex flex-col gap-6"
            @submit="send($event.data, challenge)"
            @error="fail($event.errors)"
        >
            <UAlert
                v-if="status === 'error'"
                role="alert"
                color="error"
                variant="subtle"
                icon="i-lucide-circle-alert"
                :title="$t('contactForm.error.title')"
                :description="$t('contactForm.error.description', { phone: site.contact.phone })"
            />
            <UFormField name="name" :label="$t('contactForm.name')" required eager-validation>
                <UInput v-model="state.name" type="text" autocomplete="name" class="w-full" />
            </UFormField>
            <UFormField name="email" :label="$t('contactForm.email')" required eager-validation>
                <UInput v-model="state.email" type="email" autocomplete="email" class="w-full" />
            </UFormField>
            <UFormField name="message" :label="$t('contactForm.message')" required eager-validation>
                <UTextarea v-model="state.message" :rows="5" autoresize class="w-full" />
            </UFormField>

            <FormHoneypot v-model="honeypot" :label="$t('formHoneypot.label')" />

            <UFormField name="consent" eager-validation>
                <UCheckbox v-model="state.consent" :label="$t('contactForm.consent')" required />
            </UFormField>
            <UButton
                type="submit"
                :loading="submitting"
                :label="$t('contactForm.submit')"
                class="self-start"
            />
        </UForm>
    </FormChallenge>
</template>

<script setup lang="ts">
import type { Form, FormErrorWithId } from "@nuxt/ui";
import { useFormSubmission } from "@joinery/forms/composables/useFormSubmission";
import type { Challenge } from "@joinery/forms/types/Challenge";
import { useContact } from "#layers/contact/app/composables/useContact";
import * as contact from "#layers/contact/shared/schemas/contact";

interface Props {
    /** The success panel's heading level, one under the heading the form sits beneath. */
    level?: 2 | 3;
}

const { level = 3 } = defineProps<Props>();

const { site } = useAppConfig();
const { t } = useI18n();
const request = useContact();
const { status } = request;

const wordIssue = (issue: contact.ContactIssue): string => t(`contactForm.errors.${issue}`);
const schema = contact.contactSchema(wordIssue);

const state = reactive<contact.Contact>({ name: "", email: "", message: "", consent: false });

const form = useTemplateRef<Form<typeof schema>>("form");

const { honeypot, submitting, validateOn, submit, onError } = useFormSubmission(form, {
    ...request,
    message: wordIssue,
});

// UForm reports errors while its own loading state still has every input disabled
const focusError = (list: readonly FormErrorWithId[]): Promise<void> =>
    nextTick(() => {
        const id = list[0]?.id;
        if (id) document.getElementById(id)?.focus();
    });

const fail = (list: FormErrorWithId[]): Promise<void> => {
    onError(list);

    return focusError(list);
};

// UForm disables every input until its submit handler settles, which would block that focus
const send = (fields: contact.Contact, challenge: Challenge): void => {
    void submit(fields, challenge).then(() => focusError(form.value?.getErrors() ?? []));
};
</script>
