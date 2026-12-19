<template>
    <section class="py-16 sm:py-24">
        <div class="site-wrap">
            <LettersReceived
                :eyebrow="$t('home.letters.eyebrow')"
                :title="$t('recognitions.letters')"
                :letters
            >
                <I18nT keypath="home.letters.lead" scope="global">
                    <template #all>
                        <ULink to="/reconocimientos/" class="underline">{{
                            $t("home.letters.all")
                        }}</ULink>
                    </template>
                </I18nT>
            </LettersReceived>
        </div>
    </section>
</template>

<script setup lang="ts">
import type { ReceivedLetter } from "~/types/ReceivedLetter";

interface Props {
    letters: ReceivedLetter[];
}

defineProps<Props>();
</script>
