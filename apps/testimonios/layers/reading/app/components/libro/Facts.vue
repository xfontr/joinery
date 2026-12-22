<template>
    <dl
        class="grid content-start gap-4 font-sans md:col-span-2 md:grid-cols-3 xl:col-span-1 xl:grid-cols-1 xl:border-l xl:border-default xl:pl-8"
    >
        <div v-if="libro.protagonists.length">
            <dt class="text-meta text-muted">{{ $t("libro.facts.people") }}</dt>
            <dd>
                <ULink
                    to="#dentro"
                    class="font-serif text-subtitle text-highlighted underline-offset-3 hover:text-primary hover:underline"
                >
                    {{ $t("libro.facts.count", libro.protagonists.length) }}
                </ULink>
            </dd>
        </div>
        <div v-if="libro.field">
            <dt class="text-meta text-muted">{{ $t("libro.facts.field") }}</dt>
            <dd>
                <ULink
                    :to="{ name: 'libros', query: { ambito: libro.field } }"
                    class="font-serif text-entry text-highlighted underline-offset-3 hover:text-primary hover:underline"
                >
                    {{ $t(`fields.${libro.field}`) }}
                </ULink>
            </dd>
        </div>
        <div v-if="among.length">
            <dt class="text-meta text-muted">{{ $t("libro.facts.among") }}</dt>
            <dd class="font-serif text-entry text-highlighted">{{ names }}</dd>
        </div>
    </dl>
</template>

<script setup lang="ts">
import type { Libro } from "#layers/catalog/shared/types/Libro";

interface Props {
    libro: Libro;
    /** The best-known names inside. */
    among: string[];
}

const { among } = defineProps<Props>();

const { locale } = useI18n();

const names = computed(() =>
    new Intl.ListFormat(locale.value, { type: "conjunction" }).format(among),
);
</script>
