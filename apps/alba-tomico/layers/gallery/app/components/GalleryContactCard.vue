<template>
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
</template>

<script setup lang="ts">
const { contact } = useRuntimeConfig().public;
</script>
