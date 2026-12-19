<template>
    <main class="lab index">
        <div class="wrap">
            <p class="eyebrow">Testimonios para la Historia</p>
            <h1>Laboratorio de diseño</h1>
            <p class="intro">
                La dirección aprobada: la D que eligió el cliente, con la portada Acercar y el
                índice A–Z de los protagonistas.
            </p>
            <NuxtLink class="direction" to="/lab/a">
                <b>A · Rostros</b>
                <span>
                    Abre con 160 caras a la vez y se acerca a las más conocidas; la lupa de la
                    derecha vuelve a alejarse. Debajo, la carta del editor, las cifras, los elogios,
                    la colección, los protagonistas con buscador, el índice A–Z, las cartas, el
                    fundador y el contacto.
                </span>
            </NuxtLink>
        </div>
    </main>
</template>

<script setup lang="ts">
import { useLab } from "~/lab/useLab";

useLab("Índice", "Testimonios");
</script>

<style scoped>
.index {
    padding: 96px 0;
}

h1 {
    font-size: clamp(44px, 6vw, 80px);
}

.intro {
    max-width: 56ch;
    margin: 20px 0 48px;
    font-size: 20px;
    color: var(--ink2);
}

.direction {
    display: grid;
    gap: 6px;
    padding: 24px 0;
    text-decoration: none;
    border-top: 1px solid var(--ink);
}

.direction:hover b {
    color: var(--red);
}

b {
    font: 500 32px/1.1 var(--serif);
}

span {
    max-width: 64ch;
    font: 16px/1.5 var(--sans);
    color: var(--ink2);
}
</style>
