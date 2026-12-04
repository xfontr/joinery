<!-- eslint-disable better-tailwindcss/no-unknown-classes -- throwaway lab -->
<template>
    <section
        id="opiniones"
        class="lkui mx-auto flex max-w-7xl flex-col gap-16 px-5 py-24 md:px-10 md:py-32"
    >
        <h2 class="text-4xl/tight text-highlighted md:text-6xl">
            Lo que dicen quienes ya han venido
        </h2>
        <div class="grid gap-16 lg:grid-cols-[3fr_2fr]">
            <figure :lang="first.lang" class="flex flex-col gap-6">
                <blockquote class="text-2xl/snug tracking-tight text-highlighted md:text-4xl">
                    «{{ first.text }}»
                </blockquote>
                <figcaption class="text-base text-muted">{{ first.name }}</figcaption>
            </figure>
            <div class="flex flex-col gap-10">
                <figure
                    v-for="item in others"
                    :key="item.name"
                    :lang="item.lang"
                    class="flex flex-col gap-3 border-t border-default pt-6"
                >
                    <blockquote class="text-lg">«{{ item.text }}»</blockquote>
                    <figcaption class="text-base text-muted">{{ item.name }}</figcaption>
                </figure>
            </div>
        </div>
    </section>
</template>
<!-- eslint-enable better-tailwindcss/no-unknown-classes -->

<script setup lang="ts">
import { voices } from "../content";

const [first = voices[0]!, ...others] = voices;
</script>
