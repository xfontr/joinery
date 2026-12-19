<template>
    <div>
        <section id="protagonistas" class="scroll-mt-20 py-16 sm:py-24">
            <div class="site-wrap">
                <PeopleProtagonistGrid :people="faces" :eyebrow="$t('home.faces.eyebrow')">
                    <template #title="{ count }">{{ $t("home.faces.title", count) }}</template>
                </PeopleProtagonistGrid>
            </div>
        </section>
        <section class="bg-muted py-16 sm:py-24">
            <div class="site-wrap">
                <PeopleAzIndex :people="faces">
                    <I18nT keypath="home.index" scope="global">
                        <template #all>
                            <ULink to="/nuestros-protagonistas/" class="underline">{{
                                $t("home.indexAll")
                            }}</ULink>
                        </template>
                    </I18nT>
                </PeopleAzIndex>
            </div>
        </section>
    </div>
</template>

<script setup lang="ts">
import type { ProtagonistPortrait } from "~/types/ProtagonistPortrait";

interface Props {
    faces: ProtagonistPortrait[];
}

defineProps<Props>();
</script>
