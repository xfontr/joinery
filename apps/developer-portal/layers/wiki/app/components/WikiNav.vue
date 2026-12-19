<template>
    <nav class="flex flex-col gap-5 text-sm">
        <div v-for="section in sections" :key="section.id" class="flex flex-col gap-1">
            <div
                class="flex items-center gap-1.5 px-2 text-xs font-medium tracking-wide text-dimmed uppercase"
            >
                <UIcon :name="section.icon" class="size-3.5" />
                {{ section.label }}
            </div>

            <div
                v-for="{ group, sole, open, overview } in groupsOf[section.id]"
                :key="group.key"
                class="flex flex-col"
            >
                <NuxtLink
                    v-if="sole"
                    :to="`/wiki${sole.path}`"
                    class="flex items-center gap-1 rounded-md px-2 py-1 font-mono text-xs transition-colors hover:bg-elevated/50"
                    :class="sole.path === current ? 'bg-elevated text-primary' : 'text-muted'"
                >
                    <span class="size-3 shrink-0" />
                    <span class="flex-1 truncate">{{ group.label }}</span>
                </NuxtLink>

                <div
                    v-else
                    class="flex items-center gap-1 rounded-md px-2 py-1 text-xs text-muted transition-colors hover:bg-elevated/50"
                >
                    <button
                        type="button"
                        class="flex shrink-0 cursor-pointer items-center"
                        :aria-label="$t('wiki.toggleGroup', { name: group.label })"
                        :aria-expanded="open"
                        @click="toggle(section, group)"
                    >
                        <UIcon
                            :name="open ? 'i-lucide-chevron-down' : 'i-lucide-chevron-right'"
                            class="size-3 text-dimmed"
                        />
                    </button>

                    <NuxtLink
                        v-if="overview"
                        :to="`/wiki${overview}`"
                        class="flex-1 truncate font-mono transition-colors hover:text-primary"
                    >
                        {{ group.label }}
                    </NuxtLink>
                    <button
                        v-else
                        type="button"
                        class="flex-1 truncate text-left font-mono"
                        @click="toggle(section, group)"
                    >
                        {{ group.label }}
                    </button>
                </div>

                <NuxtLink
                    v-for="entry in open && !sole ? group.entries : []"
                    :key="entry.path"
                    :to="`/wiki${entry.path}`"
                    class="flex items-center gap-2 rounded-md py-1 pr-2 pl-6 transition-colors hover:bg-elevated/50"
                    :class="
                        entry.path === current
                            ? 'bg-elevated font-medium text-primary'
                            : 'text-default'
                    "
                >
                    <UIcon :name="kindIcon(entry.kind)" class="size-3.5 shrink-0 text-dimmed" />
                    <span class="flex-1 truncate">{{ entry.label }}</span>
                </NuxtLink>
            </div>
        </div>
    </nav>
</template>

<script setup lang="ts">
import type { WikiEntry, WikiGroup, WikiSection } from "#layers/wiki/app/utils/wiki.ts";

interface Props {
    sections: WikiSection[];
    current?: string;
}

const { sections, current = "" } = defineProps<Props>();

const { t } = useI18n();

const holdsCurrent = (group: WikiGroup): boolean =>
    group.entries.some((entry) => entry.path === current);

/** A group that is only its README is a link, not a folder holding one page called "Overview". */
const soleEntry = (group: WikiGroup): WikiEntry | null =>
    group.entries.length === 1 ? (group.entries[0] ?? null) : null;

/** Every group lists its directory's own README first, so the group label doubles as a link to it. */
const overviewPath = (group: WikiGroup): string | null =>
    group.entries.find((entry) => entry.label === t("wiki.overview"))?.path ?? null;

const opensByDefault = (group: WikiGroup): boolean => holdsCurrent(group);

// Which groups a click flipped away from their default, not which are open, so a group left alone
// keeps tracking `holdsCurrent` as the reader navigates.
const toggled = ref(new Set<string>());

const isOpen = (section: WikiSection, group: WikiGroup): boolean => {
    const key = `${section.id}/${group.key}`;
    const isDefault = opensByDefault(group);

    return toggled.value.has(key) ? !isDefault : isDefault;
};

const groupsOf = computed(() =>
    Object.fromEntries(
        sections.map((section) => [
            section.id,
            section.groups.map((group) => ({
                group,
                sole: soleEntry(group),
                open: isOpen(section, group),
                overview: overviewPath(group),
            })),
        ]),
    ),
);

const toggle = (section: WikiSection, group: WikiGroup): void => {
    const key = `${section.id}/${group.key}`;
    const next = new Set(toggled.value);

    if (next.has(key)) next.delete(key);
    else next.add(key);

    toggled.value = next;
};
</script>
