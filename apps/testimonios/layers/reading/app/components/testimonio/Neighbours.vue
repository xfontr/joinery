<template>
    <nav
        v-if="testimonio.previous || testimonio.next"
        :aria-label="$t('testimonio.neighbours')"
        class="site-wrap mt-16 grid gap-6 font-sans sm:grid-cols-2"
    >
        <ULink
            v-if="testimonio.previous"
            raw
            :to="testimonio.previous.path"
            rel="prev"
            class="group flex min-h-11 flex-col border-t border-accented pt-6"
        >
            <span class="text-meta text-muted">{{ $t("testimonio.previous") }}</span>
            <span class="font-serif text-subtitle text-highlighted group-hover:underline">
                {{ testimonio.previous.name }}
            </span>
        </ULink>
        <ULink
            v-if="testimonio.next"
            raw
            :to="testimonio.next.path"
            rel="next"
            class="group flex min-h-11 flex-col border-t border-accented pt-6 sm:col-start-2 sm:text-right"
        >
            <span class="text-meta text-muted">{{ $t("testimonio.next") }}</span>
            <span class="font-serif text-subtitle text-highlighted group-hover:underline">
                {{ testimonio.next.name }}
            </span>
        </ULink>
    </nav>
</template>

<script setup lang="ts">
import type { Testimonio } from "#layers/catalog/shared/types/Testimonio";

interface Props {
    testimonio: Testimonio;
}

defineProps<Props>();
</script>
