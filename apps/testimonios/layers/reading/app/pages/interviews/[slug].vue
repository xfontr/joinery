<template>
    <TestimonioView v-if="testimonio" :testimonio />
</template>

<script setup lang="ts">
import type { Testimonio } from "#layers/catalog/shared/types/Testimonio";

definePageMeta({ name: "interview", path: "/:kind(entrevista|prologo)/:slug/" });

const route = useRoute();

const testimonio = await useCatalogRead<Testimonio>(
    () => {
        const { kind, slug } = route.params as { kind: string; slug: string };

        return `/api/testimonios/${kind}/${slug}`;
    },
    ({ name }) => name,
);
</script>
