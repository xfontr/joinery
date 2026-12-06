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
        <defs>
            <clipPath :id="sky">
                <path d="M0 420V180A200 180 0 0 1 400 180V420Z" />
            </clipPath>
        </defs>
        <!-- The page colour, so the arch runs into the section below without an edge -->
        <path d="M0 460V180A200 180 0 0 1 400 180V460Z" fill="var(--ui-bg)" stroke="none" />
        <g :clip-path="`url(#${sky})`">
            <circle data-rise cx="200" cy="175" r="58" fill="var(--ui-secondary)" stroke="none" />
            <circle data-halo cx="200" cy="175" r="58" stroke="var(--ui-secondary)" />
        </g>
        <path data-draw style="--d: 0s" pathLength="1" d="M40 420H360" />
        <g
            v-for="(side, index) in SIDES"
            :key="side"
            :transform="side"
            :style="{ '--d': `${0.6 + index * 0.18}s` }"
        >
            <rect
                data-draw
                data-filled
                pathLength="1"
                x="66"
                y="252"
                width="30"
                height="116"
                rx="15"
                fill="var(--ui-bg-elevated)"
                transform="rotate(-9 81 368)"
            />
            <rect
                data-draw
                data-filled
                data-step="1"
                pathLength="1"
                x="78"
                y="336"
                width="88"
                height="30"
                rx="12"
                fill="var(--ui-bg-elevated)"
            />
            <path data-draw data-step="1" pathLength="1" d="M96 318H150Q160 318 160 328V336" />
            <path data-draw data-step="2" pathLength="1" d="M90 366L82 420M156 366L164 420" />
        </g>
        <path data-draw style="--d: 1s" pathLength="1" d="M176 366H224M200 366V420M186 420H214" />
        <path
            data-draw
            data-filled
            style="--d: 1.3s"
            pathLength="1"
            d="M190 366L187 344H213L210 366Z"
            fill="var(--ui-text-highlighted)"
        />
        <g data-sway>
            <path
                v-for="leaf in LEAVES"
                :key="leaf.stem"
                data-draw
                style="--d: 1.6s"
                pathLength="1"
                :d="leaf.stem"
            />
            <path
                v-for="(leaf, index) in LEAVES"
                :key="leaf.blade"
                data-pop
                :style="{ '--d': `${2.05 + index * 0.1}s`, transformOrigin: leaf.origin }"
                :d="leaf.blade"
                fill="var(--ui-text-highlighted)"
            />
        </g>
    </svg>
</template>

<script setup lang="ts">
const SIDES = ["", "translate(400 0) scale(-1 1)"];

const LEAVES = [
    {
        stem: "M200 344C200 318 196 300 186 286",
        blade: "M186 286C176 284 172 292 176 298C184 300 188 294 186 286Z",
        origin: "186px 286px",
    },
    {
        stem: "M200 344C202 316 210 298 222 290",
        blade: "M222 290C232 286 236 294 230 300C222 302 220 296 222 290Z",
        origin: "222px 290px",
    },
    {
        stem: "M200 344C198 326 204 312 200 300",
        blade: "M200 300C194 294 196 286 200 282C204 286 206 294 200 300Z",
        origin: "200px 300px",
    },
];

const sky = useId();
</script>

<style scoped>
[data-halo] {
    opacity: 0;
}

@media (prefers-reduced-motion: no-preference) {
    [data-draw] {
        stroke-dasharray: 1 2;
        animation: draw 0.9s cubic-bezier(0.65, 0, 0.35, 1) var(--d) both;
    }

    [data-step="1"] {
        animation-delay: calc(var(--d) + 0.25s);
    }

    [data-step="2"] {
        animation-delay: calc(var(--d) + 0.5s);
    }

    [data-filled] {
        animation:
            draw 0.9s cubic-bezier(0.65, 0, 0.35, 1) var(--d) both,
            fill-in 0.6s ease-out calc(var(--d) + 0.6s) both;
    }

    [data-filled][data-step="1"] {
        animation-delay: calc(var(--d) + 0.25s), calc(var(--d) + 0.85s);
    }

    [data-rise] {
        animation: rise 1.8s cubic-bezier(0.16, 1, 0.3, 1) 0.2s both;
    }

    [data-halo] {
        transform-origin: 200px 175px;
        animation: halo 1.4s cubic-bezier(0.16, 1, 0.3, 1) 1.3s;
    }

    [data-pop] {
        animation: pop 0.6s cubic-bezier(0.34, 1.56, 0.64, 1) var(--d) both;
    }

    [data-sway] {
        transform-origin: 200px 344px;
        animation: sway 5s ease-in-out 2.8s infinite alternate;
    }
}

@keyframes draw {
    from {
        stroke-dashoffset: 1;
        opacity: 0;
    }

    8% {
        opacity: 1;
    }

    to {
        stroke-dashoffset: 0;
    }
}

@keyframes fill-in {
    from {
        fill-opacity: 0;
    }
}

/* Far enough down that the whole disc starts below the floor line the clip ends at */
@keyframes rise {
    from {
        transform: translateY(310px);
    }
}

@keyframes halo {
    from {
        opacity: 0.9;
        transform: scale(1);
    }

    to {
        opacity: 0;
        transform: scale(1.6);
    }
}

@keyframes pop {
    from {
        transform: scale(0);
    }
}

@keyframes sway {
    from {
        transform: rotate(-2deg);
    }

    to {
        transform: rotate(2deg);
    }
}
</style>
