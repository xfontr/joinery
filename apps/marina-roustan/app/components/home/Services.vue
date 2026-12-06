<template>
    <section id="servicios" class="py-24 md:py-32">
        <div class="mx-auto max-w-264 px-5 min-[56.25rem]:px-10">
            <BaseSectionHead
                :title="$t('services.title')"
                :to="$localePath('therapies')"
                :more="$t('services.more')"
            />

            <div ref="rows" class="flex flex-col gap-18 min-[56.25rem]:gap-26">
                <article
                    v-for="(item, index) in items"
                    :key="item.title"
                    class="grid items-center gap-7 min-[56.25rem]:gap-20"
                    :class="
                        index % 2
                            ? 'min-[56.25rem]:grid-cols-[minmax(0,1fr)_minmax(0,19rem)]'
                            : 'min-[56.25rem]:grid-cols-[minmax(0,19rem)_minmax(0,1fr)]'
                    "
                >
                    <NuxtImg
                        :src="item.image"
                        width="304"
                        height="243"
                        sizes="304px"
                        format="webp"
                        loading="lazy"
                        alt=""
                        data-reveal="0"
                        class="aspect-5/4 w-full max-w-76 object-contain"
                        :class="{ 'min-[56.25rem]:order-last': index % 2 }"
                    />
                    <div data-reveal="1" class="max-w-xl">
                        <h3 class="text-service">{{ item.title }}</h3>
                        <p class="mt-4">{{ item.lead }}</p>
                        <p class="mt-3 text-muted">{{ item.body }}</p>
                    </div>
                </article>
            </div>

            <p class="mt-20 border-t border-default pt-6 text-base/copy text-muted">
                {{ $t("services.forensic") }}
                <ULink raw to="#contacto" class="ml-1 font-semibold text-highlighted">
                    {{ $t("actions.caseContact") }}
                </ULink>
            </p>
        </div>
    </section>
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
