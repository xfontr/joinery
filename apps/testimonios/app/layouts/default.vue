<template>
    <div class="flex min-h-dvh flex-col">
        <a
            href="#contenido"
            class="sr-only z-60 bg-inverted font-sans text-control font-semibold text-inverted focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:px-4 focus:py-3"
            >{{ $t("a11y.skip") }}</a
        >

        <ShellSiteHeader />

        <UMain id="contenido" tabindex="-1" class="min-h-0 flex-1 outline-none">
            <slot />
        </UMain>

        <ShellSiteFooter />
    </div>
</template>
