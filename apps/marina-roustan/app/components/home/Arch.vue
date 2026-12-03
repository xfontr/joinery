<template>
    <svg
        viewBox="0 0 400 460"
        aria-hidden="true"
        fill="none"
        stroke="var(--ui-text-highlighted)"
        stroke-width="3"
        stroke-linecap="round"
        stroke-linejoin="round"
    >
        <!-- The page colour, so the arch runs into the section below without an edge -->
        <path d="M0 460V180A200 180 0 0 1 400 180V460Z" fill="var(--ui-bg)" stroke="none" />
        <circle cx="200" cy="175" r="58" fill="var(--ui-secondary)" stroke="none" />
        <path d="M40 420H360" />
        <g :id="chair">
            <rect
                x="66"
                y="252"
                width="30"
                height="116"
                rx="15"
                fill="var(--ui-bg-elevated)"
                transform="rotate(-9 81 368)"
            />
            <rect x="78" y="336" width="88" height="30" rx="12" fill="var(--ui-bg-elevated)" />
            <path d="M96 318H150Q160 318 160 328V336" />
            <path d="M90 366L82 420M156 366L164 420" />
        </g>
        <use :href="`#${chair}`" transform="translate(400 0) scale(-1 1)" />
        <path d="M176 366H224M200 366V420M186 420H214" />
        <path d="M190 366L187 344H213L210 366Z" fill="var(--ui-text-highlighted)" />
        <path
            d="M200 344C200 318 196 300 186 286M200 344C202 316 210 298 222 290M200 344C198 326 204 312 200 300"
        />
        <path
            d="M186 286C176 284 172 292 176 298C184 300 188 294 186 286ZM222 290C232 286 236 294 230 300C222 302 220 296 222 290ZM200 300C194 294 196 286 200 282C204 286 206 294 200 300Z"
            fill="var(--ui-text-highlighted)"
        />
    </svg>
</template>

<script setup lang="ts">
const chair = useId();
</script>
