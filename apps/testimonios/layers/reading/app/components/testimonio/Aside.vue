<template>
    <aside
        class="grid content-start gap-6 max-lg:grid-cols-[8rem_minmax(0,1fr)] lg:sticky lg:top-24 lg:self-start"
    >
        <figure v-if="testimonio.portrait">
            <CatalogPicture
                :picture="testimonio.portrait"
                :sizes="PORTRAIT_FRAME"
                priority
                class="aspect-4/5 w-full object-cover object-[50%_20%] grayscale sepia-[0.12]"
            />
        </figure>
        <ULink
            v-if="testimonio.book"
            raw
            :to="testimonio.book.path"
            class="group grid grid-cols-[3.5rem_1fr] items-center gap-4 lg:border-t lg:border-default lg:pt-6"
        >
            <CatalogPicture
                v-if="testimonio.book.cover"
                :picture="testimonio.book.cover"
                :sizes="COVER_FRAME"
                decorative
                class="h-auto w-14 drop-shadow-[0_8px_10px_rgb(0_0_0/30%)]"
            />
            <span v-else />
            <span>
                <span class="block font-sans text-meta text-muted">
                    {{ $t("testimonio.publishedIn") }}
                </span>
                <span class="block font-serif text-entry text-highlighted group-hover:text-primary">
                    {{ testimonio.book.title }}
                </span>
            </span>
        </ULink>
        <UButton
            v-if="hasContact"
            to="/contacto/"
            color="neutral"
            variant="outline"
            size="xl"
            block
            class="rounded-none max-lg:col-span-2"
        >
            {{ $t("libro.order") }}
        </UButton>
    </aside>
</template>

<script setup lang="ts">
import { COVER_FRAME, PORTRAIT_FRAME } from "#layers/catalog/shared/constants";
import type { Testimonio } from "#layers/catalog/shared/types/Testimonio";

interface Props {
    testimonio: Testimonio;
}

defineProps<Props>();

const hasContact = useRouter().hasRoute("contacto");
</script>
