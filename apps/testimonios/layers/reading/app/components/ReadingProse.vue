<template>
    <!-- eslint-disable-next-line vue/no-v-html -- sanitised on the server by toSafeHtml -->
    <div :class="PROSE" v-html="html" />
</template>

<script setup lang="ts">
interface Props {
    /** WordPress's body, already through the catalog's sanitiser. */
    html: string;
}

defineProps<Props>();

const PROSE = [
    "max-w-measure-reading text-reading wrap-break-word",
    "[&_p]:mb-5 [&_ul]:mb-5 [&_ol]:mb-5 [&_ul]:list-disc [&_ol]:list-decimal [&_ul,&_ol]:pl-6 [&_li]:mb-1.5",
    "[&_h2]:mt-10 [&_h2]:mb-4 [&_h2]:text-shelf [&_h3]:mt-8 [&_h3]:mb-3 [&_h3]:text-subtitle",
    "[&_h4,&_h5,&_h6]:mt-6 [&_h4,&_h5,&_h6]:mb-2 [&_h4,&_h5,&_h6]:font-semibold",
    "[&_a]:text-primary [&_a]:underline [&_a]:underline-offset-2 [&_strong]:font-semibold",
    "[&_blockquote]:my-6 [&_blockquote]:border-l-(length:--rule-width) [&_blockquote]:border-accented [&_blockquote]:pl-5 [&_blockquote]:italic",
    "[&_img]:my-6 [&_img]:h-auto [&_img]:max-w-full [&_>*:first-child]:mt-0",
];
</script>
