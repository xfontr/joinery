<template>
    <div class="pb-16 sm:pb-24">
        <DirectoryHead v-model="query" :total />

        <div class="site-wrap grid gap-x-12 gap-y-6 pt-8 lg:grid-cols-[17rem_minmax(0,1fr)]">
            <DirectoryShelves :shelves :selected="state.libro" @pick="(libro) => set({ libro })" />

            <section class="min-w-0">
                <DirectoryResultBar
                    :count="found.length"
                    :chips
                    :by-book
                    @clear="set"
                    @order="(orden) => set({ orden })"
                />
                <DirectorySelectedBook v-if="selected" :book="selected" />
                <DirectoryFeatured v-if="featured.length" :people="featured" />

                <p v-if="!found.length" class="mt-10 text-lead">
                    {{ $t("directory.none", { query: state.q }) }}
                </p>
                <DirectoryByBook v-else-if="byBook" :groups />
                <DirectoryByLetter v-else :people="found" />
            </section>
        </div>
    </div>
</template>

<script setup lang="ts">
const { t, n } = useI18n();

const { data: directory, error } = await useDirectory();

throwIfFailed(error);

const { state, set, query, found, shelves, selected, chips, byBook, featured, groups, total } =
    useDirectoryBrowse(directory);

const count = computed(() => n(total.value));

useSeoMeta({
    title: () => t("directory.title"),
    description: () => t("directory.intro", { count: count.value }),
});
</script>
