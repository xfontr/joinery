<template>
    <div>
        <BasePageHeading
            :kicker="$t('publish.kicker')"
            :title="$t('publish.title')"
            :lead="$t('publish.lead')"
        />
        <div class="mt-7 flex flex-col gap-3 sm:flex-row">
            <UButton
                :label="$t('publish.actions.article')"
                :to="{ hash: '#propuesta' }"
                class="justify-center"
            />
            <UButton
                variant="outline"
                color="neutral"
                :label="$t('publish.actions.thesis')"
                :to="{ hash: '#tesis' }"
                class="justify-center"
            />
        </div>
    </div>
</template>
