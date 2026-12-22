<template>
    <UPopover
        :open
        :reference
        :content="{ side: 'top', onOpenAutoFocus: keepFocus, onCloseAutoFocus: keepFocus }"
        :ui="{ content: 'w-96 max-w-[calc(100vw-2rem)]' }"
        @update:open="$emit('update:open', $event)"
    >
        <template #content>
            <div
                class="flex flex-col gap-3 p-4"
                @pointerenter="$emit('enter')"
                @pointerleave="$emit('leave')"
            >
                <div v-if="article" class="flex flex-col gap-2">
                    <p class="text-kicker">{{ article.law }}</p>
                    <p class="font-serif font-semibold text-highlighted">{{ article.title }}</p>
                    <div
                        class="flex max-h-60 flex-col gap-2 overflow-y-auto font-serif text-citation text-toned"
                    >
                        <p v-for="(paragraph, index) in article.paragraphs" :key="index">
                            {{ paragraph }}
                        </p>
                    </div>
                </div>
                <p v-else-if="error" class="text-sm text-toned">{{ $t("lawCard.error") }}</p>
                <output v-else :aria-label="$t('common.loading')" class="grid gap-2">
                    <USkeleton class="h-4 w-1/3" />
                    <USkeleton class="h-4 w-full" />
                    <USkeleton class="h-4 w-4/5" />
                </output>

                <div
                    class="flex flex-wrap items-center justify-between gap-x-4 border-t border-default pt-3 text-xs text-muted"
                >
                    <span v-if="article?.inForceSince">
                        {{ $t("lawCard.since", { date: $d(article.inForceSince, "long") }) }}
                    </span>
                    <ULink
                        :to="reference.href"
                        target="_blank"
                        class="font-semibold text-primary hover:underline"
                    >
                        {{ $t("lawCard.source") }}
                    </ULink>
                </div>
            </div>
        </template>
    </UPopover>
</template>

<script setup lang="ts">
interface Props {
    open: boolean;
    /** The citation the card hangs from, as the body mapper linked it. */
    reference: HTMLAnchorElement;
}

const { reference } = defineProps<Props>();

defineEmits<{ "update:open": [open: boolean]; enter: []; leave: [] }>();

// `data-law` holds `<boeId>/<anchor>`, split so the path matches the route's two params
const lawPath = () => {
    const [law, article] = (reference.dataset.law ?? "").split("/");

    return `/api/laws/${law}/${article}` as const;
};

const { data: article, error } = useCachedFetch(lawPath, { server: false, lazy: true });

// The reader is mid-sentence: the card must never take the focus from the citation
const keepFocus = (event: Event): void => event.preventDefault();
</script>
