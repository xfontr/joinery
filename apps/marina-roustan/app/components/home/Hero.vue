<template>
    <section class="overflow-hidden bg-muted">
        <div
            class="site-wrap grid gap-10 pt-10 min-[56.25rem]:min-h-136 min-[56.25rem]:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] min-[56.25rem]:gap-12 min-[56.25rem]:pt-16"
        >
            <div class="self-center min-[56.25rem]:pb-18">
                <h1 class="max-w-[16ch] text-display">{{ $t("hero.title") }}</h1>
                <p class="mt-5 max-w-136 text-xl/copy">{{ $t("hero.lead") }}</p>
                <div class="mt-7 flex flex-wrap gap-3">
                    <BaseCta to="#contacto">{{ $t("actions.appointment") }}</BaseCta>
                    <BaseCta :to="whatsapp" variant="outline" external>
                        {{ $t("hero.whatsapp") }}
                    </BaseCta>
                </div>
                <p class="mt-6 text-proof text-muted">{{ $t("hero.proof") }}</p>
            </div>
            <HomeArch class="block h-auto w-full max-w-100 self-end justify-self-center" />
        </div>
    </section>
</template>

<script setup lang="ts">
const whatsapp = useWhatsApp();
</script>
