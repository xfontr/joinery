<!-- eslint-disable better-tailwindcss/no-unknown-classes -- throwaway lab -->
<template>
    <ConsultaShell page="contacto">
        <ContactSide :ask-topic="false" class="lkui" />
    </ConsultaShell>
</template>
<!-- eslint-enable better-tailwindcss/no-unknown-classes -->

<script setup lang="ts">
import ContactSide from "~/lab/sections/ContactSide.vue";
import ConsultaShell from "~/lab2/c/ConsultaShell.vue";

useHead({ title: "E · Contacto · Lab 2" });
</script>
