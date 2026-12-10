<template>
    <!-- Beside the menu rather than in #__nuxt, which the open menu makes inert and stacks under it -->
    <Teleport to="#teleports">
        <div
            class="pointer-events-none fixed inset-0 z-xxl h-screen w-screen"
            :class="inverted && 'backdrop-invert'"
        >
            <button
                type="button"
                :aria-label="$t('invert.label')"
                :aria-pressed="inverted"
                class="pointer-events-auto absolute right-toggle bottom-m flex size-11 items-center justify-center text-l filter-[grayscale(1)_brightness(100)]"
                @click="inverted = !inverted"
            >
                {{ $t("invert.toggle") }}
            </button>
        </div>
    </Teleport>
</template>

<script setup lang="ts">
const inverted = useState("inverted", () => false);

useHead({ bodyAttrs: { "data-theme": () => (inverted.value ? "invert" : "default") } });
</script>
