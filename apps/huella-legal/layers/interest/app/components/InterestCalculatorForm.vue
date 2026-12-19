<template>
    <UForm
        ref="form"
        :schema
        :state
        :validate-on="[]"
        novalidate
        class="flex flex-col gap-6"
        @submit="onSubmit"
        @error="onError"
    >
        <FormErrorSummary :errors />
        <UFormField name="rate" :label="$t('interestCalculator.rate.label')">
            <URadioGroup v-model="state.rate" :items="rates" />
        </UFormField>

        <div class="grid grid-cols-1 gap-6 sm:grid-cols-2">
            <UFormField name="from" :label="$t('interestCalculator.from.label')">
                <UInput v-model="state.from" type="date" class="w-full" />
            </UFormField>
            <UFormField name="to" :label="$t('interestCalculator.to.label')">
                <UInput v-model="state.to" type="date" class="w-full" />
            </UFormField>
        </div>

        <UFormField
            name="principal"
            :label="$t('interestCalculator.principal.label')"
            :hint="$t('interestCalculator.principal.hint')"
        >
            <UInput
                v-model="state.principal"
                inputmode="decimal"
                autocomplete="off"
                class="w-full"
            />
        </UFormField>

        <UButton
            type="submit"
            :label="$t('interestCalculator.submit')"
            class="justify-center sm:self-start"
        />
    </UForm>
</template>

<script setup lang="ts">
import type { FormSubmitEvent } from "@nuxt/ui";
import { useErrorSummary } from "@joinery/forms/composables/useErrorSummary";
import { type InterestForm, interestFormSchema } from "#layers/interest/app/schemas/interestForm";
import type { InterestInput } from "#layers/interest/app/types/InterestInput";

interface FormState {
    principal: string;
    rate: InterestForm["rate"];
    from: string;
    to: string;
}

const emit = defineEmits<{ submit: [input: InterestInput]; edit: [] }>();

const { t } = useI18n();

const form = useTemplateRef("form");

const schema = interestFormSchema((issue) => t(`interestCalculator.errors.${issue}`));

const state = reactive<FormState>({
    principal: "",
    rate: "legal",
    from: "",
    to: "",
});

const { errors, list } = useErrorSummary((field) => t(`interestCalculator.${field}.label`));

const rates = useInterestRateOptions(["legal", "judicial"]);

const { onError, reset } = useInterestFormValidation(form, state, list, () => emit("edit"));

const onSubmit = ({ data }: FormSubmitEvent<InterestForm>) => {
    reset();
    emit("submit", {
        principal: data.principal,
        ratePercent: INTEREST_RATES[data.rate],
        from: data.from,
        to: data.to,
    });
};
</script>
