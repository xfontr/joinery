<template>
    <div class="fixed inset-0 flex items-center justify-center">
        <h1 class="sr-only">{{ $t("menu.contact") }}</h1>
        <article class="flex max-w-68 flex-col gap-s text-center text-m">
            <p>{{ $t("contact.description") }}</p>
            <p>{{ $t("contact.location") }}</p>
            <I18nT keypath="contact.inquiries" tag="p" scope="global">
                <template #email>
                    <a :href="`mailto:${contact.email}`">{{ contact.email }}</a>
                </template>
            </I18nT>
            <p>
                <a :href="contact.instagram" target="_blank" rel="noopener">
                    {{ $t("contact.instagram") }}
                </a>
            </p>
        </article>
        <GenresPhoto
            v-if="photo"
            :photo
            :sizes="PHOTO_SIZES.fullBleed"
            class="absolute inset-0 -z-s h-screen w-screen object-cover"
        />
    </div>
</template>

<script setup lang="ts">
const { contact } = useRuntimeConfig().public;

const photos = await useBackdrop("contact");

const photo = computed(() => photos.value[0]);
const { t } = useI18n();

usePageSeo({ title: t("menu.contact"), description: t("meta.contact"), photo: photo.value });
</script>
