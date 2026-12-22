<template>
    <section class="mt-8">
        <h2 class="mb-4 font-sans text-meta font-semibold text-muted">
            {{ $t("directory.featured") }}
        </h2>
        <PeopleFaceRow :people />
    </section>
</template>

<script setup lang="ts">
import type { ProtagonistPortrait } from "~/types/ProtagonistPortrait";

interface Props {
    people: (ProtagonistPortrait & { to: string })[];
}

defineProps<Props>();
</script>
