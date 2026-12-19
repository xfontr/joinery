<template>
    <UContainer class="grid grid-cols-1 gap-12 pt-6 pb-16 lg:grid-cols-12 lg:gap-x-12 lg:pb-20">
        <div class="lg:col-span-8">
            <slot name="main" />
        </div>
        <div class="flex flex-col gap-10 lg:col-span-4">
            <slot name="aside" />
        </div>
    </UContainer>
</template>
