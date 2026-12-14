<template>
    <figure>
        <blockquote class="indent-[-0.4em] text-pull-quote text-highlighted italic">
            <span aria-hidden="true" class="text-primary">“</span>{{ quote.text
            }}<span aria-hidden="true" class="text-primary">”</span>
        </blockquote>
        <BaseCite :name="quote.name" :role="quote.role" strong />
    </figure>
</template>

<script setup lang="ts">
import type { Quote } from "~/types/Quote";

interface Props {
    quote: Quote;
}

defineProps<Props>();
</script>
