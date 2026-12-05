<template>
    <aside class="flex flex-col items-start gap-3 rounded-lg border border-default bg-elevated p-8">
        <h3 class="text-2xl">{{ $t("courtReferral.title") }}</h3>
        <p>{{ $t("courtReferral.body") }}</p>
        <ULink to="#contacto" class="inline-flex min-h-11 items-center font-semibold text-primary">
            {{ $t("actions.caseContact") }} <span aria-hidden="true">→</span>
        </ULink>
        <ULink to="/sobre-mi/" class="inline-flex min-h-11 items-center font-semibold text-primary">
            {{ $t("courtReferral.trajectory") }} <span aria-hidden="true">→</span>
        </ULink>
    </aside>
</template>
