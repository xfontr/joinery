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
import {
    type Contact,
    type ContactIssue,
    contactSchema,
} from "#layers/contact/shared/schemas/contact";

interface Props {
    /** The success panel's heading level, one under the heading the form sits beneath. */
    level?: 2 | 3;
}

const { level = 3 } = defineProps<Props>();

const { site } = useAppConfig();
const { t } = useI18n();
const { status, errors, send: post } = useContact();

const issueMessage = (issue: ContactIssue): string => t(`contactForm.errors.${issue}`);
const schema = contactSchema(issueMessage);

const state = reactive<Contact>({
    name: "",
    email: "",
    message: "",
    consent: false,
});

const form = useTemplateRef<Form<typeof schema>>("form");

const { honeypot, submitting, validateOn, submit, onError } = useFormSubmission(form, {
    status,
    errors,
    send: post,
    message: issueMessage,
});

const focusFirst = async (formErrors: readonly FormErrorWithId[]): Promise<void> => {
    // UForm reports errors while its own loading state still has every input disabled
    await nextTick();
    const [first] = formErrors;
    if (first?.id) document.getElementById(first.id)?.focus();
};

const fail = async (formErrors: FormErrorWithId[]): Promise<void> => {
    onError(formErrors);
    await focusFirst(formErrors);
};

const sendAndFocus = async (contact: Contact, challenge: Challenge): Promise<void> => {
    await submit(contact, challenge);
    await focusFirst(form.value?.getErrors() ?? []);
};

// UForm disables every input until its submit handler settles, which would block that focus
const send = (contact: Contact, challenge: Challenge): void => {
    void sendAndFocus(contact, challenge);
};
</script>
