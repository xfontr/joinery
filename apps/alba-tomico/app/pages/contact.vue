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
        <img
            v-if="photo"
            :src="photo.src"
            :alt="photo.alt"
            :width="photo.width"
            :height="photo.height"
            class="absolute inset-0 -z-s h-screen w-screen object-cover"
        />
    </div>
</template>

<script setup lang="ts">
const { contact } = useRuntimeConfig().public;

const view = await useView(() => "contact");

const photo = computed(() => view.value?.photos[0]);
</script>
