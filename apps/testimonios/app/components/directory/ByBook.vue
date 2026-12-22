<template>
    <div>
        <section
            v-for="group in groups"
            :key="group.book.slug"
            class="mt-8 border-t border-default pt-5 [contain-intrinsic-size:auto_360px] [content-visibility:auto]"
        >
            <div
                class="mb-4 grid grid-cols-[3rem_1fr] items-center gap-4 sm:grid-cols-[3rem_1fr_auto]"
            >
                <CatalogPicture
                    v-if="group.book.cover"
                    :picture="group.book.cover"
                    :sizes="COVER_FRAME"
                    decorative
                    class="max-h-16 w-12 object-contain object-bottom"
                />
                <span v-else />
                <div>
                    <h2 class="font-serif text-subtitle">{{ group.book.title }}</h2>
                    <p class="font-sans text-meta text-muted">{{ group.label }}</p>
                </div>
                <ULink
                    raw
                    :to="group.book.to"
                    class="inline-flex min-h-11 items-center font-sans text-control text-highlighted underline underline-offset-3 hover:text-primary max-sm:col-start-2"
                >
                    {{ $t("directory.seeBook") }}
                </ULink>
            </div>
            <PeopleNameList :people="group.people" />
        </section>
    </div>
</template>

<script setup lang="ts">
import { COVER_FRAME } from "#layers/catalog/shared/constants";
import type { DirectoryBook } from "~/types/DirectoryBook";
import type { DirectoryPerson } from "~/types/DirectoryPerson";

interface Props {
    groups: { book: DirectoryBook; people: DirectoryPerson[]; label: string }[];
}

defineProps<Props>();
</script>
