<template>
    <ul class="grid gap-x-12 gap-y-11 sm:grid-cols-2 lg:grid-cols-3">
        <li v-for="quote in quotes" :key="quote.name">
            <figure>
                <blockquote class="text-quote">
                    <span aria-hidden="true" class="block h-6 text-quote-mark text-primary">“</span>
                    {{ quote.text }}
                </blockquote>
                <BaseCite :name="quote.name" :role="quote.role" />
            </figure>
        </li>
    </ul>
</template>

<script setup lang="ts">
import type { Quote } from "~/types/Quote";

interface Props {
    quotes: Quote[];
}

defineProps<Props>();
</script>
