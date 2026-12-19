<script setup lang="ts">
const taps = ref(0);
</script>

<template>
    <main>
        <button type="button" @click="taps++">Tap</button>
        <output>{{ taps }}</output>
    </main>
</template>
