<template>
    <div
        class="pointer-events-none fixed inset-0 z-xxl h-screen w-screen"
        :class="inverted && 'backdrop-invert'"
    >
        <button
            type="button"
            :aria-label="$t('invert.label')"
            :aria-pressed="inverted"
            class="pointer-events-auto absolute right-toggle bottom-m z-xl flex size-11 cursor-pointer items-center justify-center text-l filter-[grayscale(1)_brightness(100)]"
            @click="inverted = !inverted"
        >
            {{ $t("invert.toggle") }}
        </button>
    </div>
</template>

<script setup lang="ts">
const inverted = useState("inverted", () => false);

useHead({ bodyAttrs: { "data-theme": () => (inverted.value ? "invert" : "default") } });
</script>
