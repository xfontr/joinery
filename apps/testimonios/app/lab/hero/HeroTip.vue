<template>
    <div v-if="tip" class="hero-tip" :style="{ left: `${tip.x}px`, top: `${tip.y}px` }">
        <b>{{ tip.name }}</b>
        <span>{{ tip.role }}</span>
    </div>
</template>

<script setup lang="ts">
import { tip } from "./pool";
</script>

<style scoped>
.hero-tip {
    position: fixed;
    z-index: 50;
    max-width: 260px;
    padding: 8px 11px;
    margin-top: 34px;
    color: #fff;
    pointer-events: none;
    background: var(--ink);
    transform: translateX(-50%);
}

b,
span {
    display: block;
}

b {
    font: 600 15px/1.25 var(--sans);
}

span {
    font: 13px/1.3 var(--sans);
    color: #c9c1b6;
}
</style>
