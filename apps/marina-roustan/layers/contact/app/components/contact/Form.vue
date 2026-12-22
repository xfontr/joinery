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
            <UFormField name="name" :label="$t('contactForm.name')" required eager-validation>
                <UInput
                    v-model="state.name"
                    autocomplete="name"
                    :placeholder="$t('contactForm.placeholders.name')"
                    size="xl"
                    class="w-full"
                />
            </UFormField>

            <fieldset>
                <legend class="mb-4 text-base text-muted">{{ $t("contactForm.reach") }}</legend>
                <div class="grid gap-6 md:grid-cols-2">
                    <UFormField name="email" :label="$t('contactForm.email')" eager-validation>
                        <UInput
                            v-model="state.email"
                            type="email"
                            autocomplete="email"
                            :placeholder="$t('contactForm.placeholders.email')"
                            size="xl"
                            class="w-full"
                        />
                    </UFormField>
                    <UFormField name="phone" :label="$t('contactForm.phone')" eager-validation>
                        <UInput
                            v-model="state.phone"
                            type="tel"
                            autocomplete="tel"
                            :placeholder="$t('contactForm.placeholders.phone')"
                            size="xl"
                            class="w-full"
                        />
                    </UFormField>
                </div>
            </fieldset>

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
                        class="text-base text-muted"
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
    phone: "",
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

const fieldOrder: readonly string[] = Object.keys(state);

const focusFirst = async (formErrors: readonly FormErrorWithId[]): Promise<void> => {
    // The email-or-phone check runs after every field's own, so its error can arrive out of order
    const [first] = formErrors.toSorted(
        (a, b) => fieldOrder.indexOf(a.name ?? "") - fieldOrder.indexOf(b.name ?? ""),
    );

    // UForm reports errors while its own loading state still has every input disabled
    await nextTick();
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
