<template>
    <section class="bg-muted pt-12 pb-14 min-[900px]:pt-18 min-[900px]:pb-20">
        <div class="mx-auto max-w-300 px-5 min-[900px]:px-10">
            <h1 class="text-4xl/10 lg:text-5xl/13 xl:text-h1/15">
                {{ title }}
            </h1>
            <p class="mt-4 max-w-xl text-lg/7.5">{{ lead }}</p>
            <slot />
        </div>
    </section>
</template>

<script setup lang="ts">
interface Props {
    title: string;
    lead: string;
}

defineProps<Props>();
</script>
