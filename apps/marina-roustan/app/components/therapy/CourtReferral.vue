<template>
    <aside class="flex flex-col items-start gap-2 rounded-xl bg-elevated p-7">
        <h3 class="mb-1.5 text-item">{{ $t("courtReferral.title") }}</h3>
        <p class="mb-1 text-base/copy text-muted">{{ $t("courtReferral.body") }}</p>
        <BaseMore :to="{ hash: '#contacto' }" class="-my-2">{{
            $t("actions.caseContact")
        }}</BaseMore>
        <BaseMore :to="$localePath('about')" class="-my-2">
            {{ $t("courtReferral.trajectory") }}
        </BaseMore>
    </aside>
</template>
