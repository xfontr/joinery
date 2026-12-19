<template>
    <section @pointermove="flip">
        <MenuLanding>
            <GenresPhoto
                v-if="photo"
                :photo
                :sizes="PHOTO_SIZES.fullBleed"
                fetchpriority="high"
                class="absolute inset-0 h-screen w-screen object-cover"
            />
        </MenuLanding>
    </section>
</template>

<script setup lang="ts">
definePageMeta({ layout: "canvas" });

const photos = await useBackdrop("home");
const { photo, flip } = useBackdropFlip(photos, useLoadedPhotos(photos, PHOTO_SIZES.fullBleed));
const { t } = useI18n();

usePageSeo({ description: t("meta.home"), photo: photos.value[0] });
</script>
