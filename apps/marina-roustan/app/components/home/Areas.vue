<template>
    <section id="ayuda" class="py-24 md:py-32">
        <div class="site-wrap">
            <h2 class="text-section">{{ $t("areas.title") }}</h2>
            <ul
                ref="list"
                class="mt-14 grid gap-x-14 gap-y-11 min-[43.75rem]:grid-cols-2 lg:grid-cols-3"
            >
                <li v-for="(item, index) in items" :key="item.title" :data-reveal="index % 3">
                    <h3 class="mb-2 text-item">{{ item.title }}</h3>
                    <p class="text-muted">{{ item.body }}</p>
                </li>
            </ul>
        </div>
    </section>
</template>

<script setup lang="ts">
interface Area {
    title: string;
    body: string;
}

interface Props {
    items: Area[];
}

defineProps<Props>();

const list = useTemplateRef("list");
useReveal(list);
</script>
