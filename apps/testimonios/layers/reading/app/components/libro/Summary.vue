<template>
    <div class="mt-4">
        <div
            :id
            :class="long && !open && 'max-h-[9lh] overflow-hidden mask-b-from-40% mask-b-to-100%'"
        >
            <ReadingProse :html class="text-body text-toned [&_p]:mb-4" />
        </div>
        <div class="mt-5 flex flex-wrap items-center gap-3 font-sans">
            <UButton
                v-if="long"
                color="neutral"
                variant="outline"
                size="xl"
                :trailing-icon="open ? 'i-lucide-chevron-up' : 'i-lucide-chevron-down'"
                :aria-expanded="open"
                :aria-controls="id"
                class="rounded-none"
                @click="open = !open"
            >
                {{ open ? $t("libro.close") : $t("libro.read") }}
            </UButton>
            <slot />
        </div>
    </div>
</template>

<script setup lang="ts">
const props = defineProps<Props>();

// About four lines of the column's measure; anything shorter shows whole
const LONG = 420;

interface Props {
    html: string;
}

const id = useId();
const open = ref(false);

const long = computed(
    () =>
        props.html
            .split("<")
            .map((part) => part.slice(part.indexOf(">") + 1))
            .join("").length > LONG,
);
</script>
