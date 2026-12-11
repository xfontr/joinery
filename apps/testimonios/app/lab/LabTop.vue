<template>
    <header class="top" :class="{ open }">
        <div class="wrap">
            <a class="brand" href="#">
                <img :src="logo" alt="" />
                <span><b>Testimonios para la Historia</b><small>Editora · Barcelona</small></span>
            </a>
            <button class="menu-toggle" type="button" :aria-expanded="open" @click="open = !open">
                Menú
            </button>
            <nav class="main">
                <a v-for="item in nav" :key="item.href" :href="item.href" @click="open = false">
                    {{ item.label }}
                </a>
                <a v-if="cta" class="cta" :href="cta.href">{{ cta.label }}</a>
            </nav>
        </div>
    </header>
</template>

<script setup lang="ts">
import { logo } from "./fixtures";

interface Link {
    href: string;
    label: string;
}

interface Props {
    nav: Link[];
    cta?: Link;
}

defineProps<Props>();

const open = ref(false);
</script>

<style scoped>
.top {
    position: sticky;
    top: 0;
    z-index: 30;
    background: rgb(247 244 238 / 95%);
    backdrop-filter: blur(10px);
    border-bottom: 1px solid var(--rule);
}

.top .wrap {
    display: flex;
    align-items: center;
    justify-content: space-between;
    height: 64px;
}

.brand {
    display: flex;
    align-items: center;
    gap: 12px;
    text-decoration: none;
}

.brand img {
    width: 32px;
}

.brand b {
    display: block;
    font: 600 19px/1.1 var(--serif);
}

.brand small {
    display: block;
    font: 13px var(--sans);
    color: var(--ink2);
}

nav.main {
    display: flex;
    align-items: center;
    gap: 28px;
    font: 15px var(--sans);
}

nav.main a {
    padding: 4px 0;
    text-decoration: none;
    border-bottom: 1.5px solid transparent;
}

nav.main a:hover {
    border-color: var(--red);
}

nav.main .cta {
    padding: 9px 16px;
    background: var(--ink);
    color: var(--paper);
    border: 0;
}

nav.main .cta:hover {
    background: var(--red);
}

.menu-toggle {
    display: none;
}

@media (width <= 1024px) {
    nav.main {
        display: none;
    }

    .menu-toggle {
        display: inline-flex;
        padding: 7px 14px;
        font: 500 15px var(--sans);
        color: var(--ink);
        background: none;
        border: 1.5px solid var(--ink);
    }

    .open nav.main {
        position: absolute;
        top: 64px;
        right: 0;
        left: 0;
        display: flex;
        flex-direction: column;
        align-items: flex-start;
        gap: 14px;
        padding: 12px var(--g) 20px;
        background: var(--paper);
        border-bottom: 1px solid var(--ink);
    }
}

@media (width <= 640px) {
    .brand small {
        display: none;
    }
}
</style>
