<template>
    <div class="grid grid-cols-[1fr_1.35fr_1fr] gap-10 p-8">
        <section v-if="menu?.fields.length">
            <h2 class="mb-3 text-meta font-semibold text-muted">{{ $t("menu.people.fields") }}</h2>
            <ul>
                <li v-for="{ field, books } in menu.fields" :key="field">
                    <ULink
                        raw
                        :to="{ name: 'libros', query: { ambito: field } }"
                        class="group flex items-baseline justify-between gap-4 border-b border-default py-2.5"
                    >
                        <span
                            class="font-serif text-entry text-highlighted group-hover:text-primary"
                        >
                            {{ $t(`fields.${field}`) }}
                        </span>
                        <span class="text-meta text-muted tabular-nums">{{ books }}</span>
                    </ULink>
                </li>
            </ul>
        </section>

        <section v-if="menu?.faces.length">
            <h2 class="mb-3 text-meta font-semibold text-muted">
                {{ $t("menu.people.featured") }}
            </h2>
            <ul class="grid grid-cols-2 gap-x-6 gap-y-3">
                <li v-for="face in menu.faces" :key="face.to">
                    <ULink
                        raw
                        :to="face.to"
                        class="group grid grid-cols-[2.5rem_1fr] items-center gap-3"
                    >
                        <CatalogPicture
                            :picture="face.portrait"
                            :sizes="PORTRAIT_FRAME"
                            decorative
                            class="aspect-4/5 w-10 object-cover object-[50%_20%] grayscale"
                        />
                        <span class="min-w-0">
                            <span
                                class="block truncate font-serif text-entry font-medium text-highlighted group-hover:text-primary"
                            >
                                {{ face.name }}
                            </span>
                            <span v-if="face.role" class="block truncate text-meta text-muted">
                                {{ face.role }}
                            </span>
                        </span>
                    </ULink>
                </li>
            </ul>
        </section>

        <div class="col-start-3 flex flex-col gap-4 border-l border-default pl-10">
            <p v-if="menu" class="font-serif text-lead text-highlighted">
                {{ $t("menu.people.search", { count: total }) }}
            </p>
            <form role="search" @submit.prevent="emit('search', query)">
                <UInput
                    v-model="query"
                    type="search"
                    icon="i-lucide-search"
                    size="xl"
                    :placeholder="$t('directory.searchPlaceholder')"
                    :aria-label="$t('menu.search')"
                    class="w-full"
                    :ui="{ base: 'bg-default ring-(length:--rule-width)' }"
                />
            </form>
            <UButton
                :to="{ name: 'nuestros-protagonistas' }"
                color="neutral"
                size="xl"
                block
                class="mt-auto"
            >
                {{ $t("menu.people.index") }}
            </UButton>
            <ULink
                raw
                :to="{ name: 'nuestros-protagonistas', query: { orden: 'libro' } }"
                class="text-center text-control text-highlighted underline underline-offset-3 hover:text-primary"
            >
                {{ $t("menu.people.byBook") }}
            </ULink>
        </div>
    </div>
</template>

<script setup lang="ts">
import { PORTRAIT_FRAME } from "#layers/catalog/shared/constants";
import type { SiteMenu } from "~/types/SiteMenu";

interface Props {
    menu?: SiteMenu | null;
}

const { menu } = defineProps<Props>();

const emit = defineEmits<{ search: [query: string] }>();

const query = ref("");

const { n } = useI18n();

const total = computed(() => menu && n(menu.people));
</script>
