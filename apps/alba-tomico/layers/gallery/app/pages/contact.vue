<template>
    <div class="fixed inset-0 flex items-center justify-center">
        <h1 class="sr-only">{{ $t("menu.contact") }}</h1>
        <GalleryContactCard />
        <GenresPhoto
            v-if="photo"
            :photo
            :sizes="PHOTO_SIZES.fullBleed"
            class="absolute inset-0 -z-s h-screen w-screen object-cover"
        />
    </div>
</template>

<script setup lang="ts">
const photos = await useBackdrop("contact");

const photo = computed(() => photos.value[0]);
const { t } = useI18n();

usePageSeo({ title: t("menu.contact"), description: t("meta.contact"), photo: photo.value });
</script>
