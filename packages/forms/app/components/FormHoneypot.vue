<template>
    <div aria-hidden="true" class="sr-only">
        <label :for="id">{{ label }}</label>
        <input :id v-model="honeypot" type="text" name="sitio" tabindex="-1" autocomplete="off" />
    </div>
</template>

<script setup lang="ts">
interface Props {
    /** What a bot reads the field as; people never see it. */
    label: string;
}

defineProps<Props>();

const honeypot = defineModel<string>({ required: true });

const id = useId();
</script>
