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
            class="flex flex-col gap-8"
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

            <FormHoneypot v-model="honeypot" :label="$t('formHoneypot.label')" />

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
                        :loading="submitting"
                        :label="$t('contactForm.submit')"
                        class="px-8"
                    />
                    <I18nT
                        keypath="contactForm.orCall"
                        scope="global"
                        tag="span"
                        class="text-muted"
                    >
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
    </FormChallenge>
</template>

<script setup lang="ts">
import type { Form, FormErrorWithId } from "@nuxt/ui";
import { useFormSubmission } from "@joinery/forms/composables/useFormSubmission";
import type { Challenge } from "@joinery/forms/types/Challenge";
import { useContact } from "@joinery/forms/composables/useContact";
import { type Contact, type ContactIssue, contactSchema } from "@joinery/forms/schemas/contact";

interface Props {
    /** The success panel's heading level, one under the heading the form sits beneath. */
    level?: 2 | 3;
}

const { level = 3 } = defineProps<Props>();

const { site } = useAppConfig();
const { t } = useI18n();
const { status, errors, send: post } = useContact();

const issueMessage = (issue: ContactIssue): string => t(`contactForm.errors.${issue}`);
const schema = contactSchema(issueMessage, useRuntimeConfig().public.forms.contact);

const state = reactive<Contact>({ name: "", reach: "", message: "", consent: false });

const form = useTemplateRef<Form<typeof schema>>("form");

const { honeypot, submitting, validateOn, submit, onError } = useFormSubmission(form, {
    status,
    errors,
    send: post,
    message: issueMessage,
});

const focusFirst = async (formErrors: readonly FormErrorWithId[]): Promise<void> => {
    const first = formErrors[0]?.id;
    // UForm reports errors while its own loading state still has every input disabled
    await nextTick();
    if (first) document.getElementById(first)?.focus();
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
