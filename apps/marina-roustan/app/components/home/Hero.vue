<template>
    <section class="overflow-hidden bg-muted">
        <UContainer class="grid gap-10 pt-10 md:grid-cols-[1.15fr_0.85fr] md:gap-12 md:pt-16">
            <div class="flex flex-col justify-center gap-6 md:pb-16">
                <h1 class="max-w-[16ch] text-4xl/tight md:text-6xl/tight">
                    {{ $t("hero.title") }}
                </h1>
                <p class="max-w-xl text-xl">
                    {{ $t("hero.lead") }}
                </p>
                <div class="flex flex-wrap gap-3">
                    <UButton
                        to="#contacto"
                        color="secondary"
                        size="xl"
                        :label="$t('actions.appointment')"
                    />
                    <UButton
                        :to="whatsapp"
                        target="_blank"
                        color="neutral"
                        variant="outline"
                        size="xl"
                        :label="$t('hero.whatsapp')"
                    >
                        <template #trailing>
                            <span class="sr-only">{{ $t("a11y.newTab") }}</span>
                        </template>
                    </UButton>
                </div>
                <p class="text-base text-muted">
                    {{ $t("hero.proof") }}
                </p>
            </div>
            <HomeArch class="w-full max-w-sm self-end justify-self-center" />
        </UContainer>
    </section>
</template>

<script setup lang="ts">
const whatsapp = useWhatsApp();
</script>
