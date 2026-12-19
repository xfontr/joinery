<template>
    <section class="bg-inverted text-inverted surface-brand">
        <UContainer
            class="relative flex flex-col gap-8 overflow-hidden py-16 md:flex-row md:items-center md:justify-between lg:py-20"
        >
            <AboutFingerprint
                draw-on-view
                class="pointer-events-none absolute -right-16 -bottom-24 size-96 text-(--ui-bg-accented)"
            />
            <div class="relative">
                <h2 class="font-serif text-4xl/tight md:text-5xl/tight">
                    {{ $t("aboutCallToAction.title") }}
                </h2>
                <p class="mt-3 max-w-xl font-serif text-standfirst text-muted">
                    {{ $t("aboutCallToAction.lead") }}
                </p>
            </div>
            <div class="relative flex shrink-0 flex-col gap-3 sm:flex-row">
                <UButton
                    :label="$t('aboutCallToAction.publish')"
                    icon="i-lucide-pen-line"
                    variant="paper"
                    :to="{ name: 'publish' }"
                    class="justify-center"
                />
                <UButton
                    :label="$t('aboutCallToAction.contact')"
                    icon="i-lucide-mail"
                    variant="outlineLight"
                    :to="{ name: 'contact' }"
                    class="justify-center"
                />
            </div>
        </UContainer>
    </section>
</template>
