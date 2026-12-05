<template>
    <UPageSection id="servicios">
        <template #title>
            <span class="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-2">
                {{ $t("services.title") }}
                <ULink
                    to="/terapias/"
                    class="inline-flex min-h-11 items-center text-lg font-normal text-primary"
                >
                    {{ $t("services.more") }} <span aria-hidden="true">→</span>
                </ULink>
            </span>
        </template>

        <div ref="rows" class="flex flex-col gap-18 md:gap-26">
            <article
                v-for="(item, index) in items"
                :key="item.title"
                class="grid items-center gap-7 md:grid-cols-[19rem_1fr] md:gap-20"
            >
                <NuxtImg
                    :src="item.image"
                    width="304"
                    height="243"
                    sizes="304px"
                    alt=""
                    data-reveal="0"
                    class="aspect-5/4 w-full max-w-76 object-contain"
                    :class="{ 'md:order-last': index % 2 }"
                />
                <div data-reveal="1" class="flex max-w-xl flex-col gap-3">
                    <h3 class="text-2xl md:text-3xl">{{ item.title }}</h3>
                    <p>{{ item.lead }}</p>
                    <p class="text-muted">{{ item.body }}</p>
                </div>
            </article>
        </div>

        <p class="border-t border-default pt-6 text-base text-muted">
            {{ $t("services.forensic") }}
            <ULink to="#contacto" class="ml-1 font-semibold text-primary">
                {{ $t("actions.caseContact") }}
            </ULink>
        </p>
    </UPageSection>
</template>

<script setup lang="ts">
interface Service {
    title: string;
    lead: string;
    body: string;
    image: string;
}

interface Props {
    items: Service[];
}

defineProps<Props>();

const rows = useTemplateRef("rows");
useReveal(rows);
</script>
