<!-- eslint-disable better-tailwindcss/no-unknown-classes, vue/max-lines-per-block -- throwaway lab -->
<template>
    <ConsultaShell page="sobre-mi">
        <div class="sand">
            <section
                class="mx-auto grid max-w-7xl gap-12 px-5 pt-16 md:grid-cols-[2fr_3fr] md:px-10 md:pt-24"
            >
                <img
                    :src="portrait"
                    alt="Retrato de la Dra. Marina Roustan"
                    width="319"
                    height="546"
                    class="order-2 mx-auto w-52 self-end md:order-1 md:w-64"
                />
                <div class="order-1 flex flex-col justify-center gap-6 md:order-2 md:pb-24">
                    <h1 class="text-4xl text-highlighted md:text-6xl">Sobre mí</h1>
                    <p v-for="line in intro.body" :key="line" class="max-w-2xl text-lg md:text-xl">
                        {{ line }}
                    </p>
                    <ul class="flex flex-wrap gap-2">
                        <li
                            v-for="item in intro.credentials"
                            :key="item"
                            class="rounded-full bg-elevated px-4 py-2 text-sm font-medium text-highlighted"
                        >
                            {{ item }}
                        </li>
                    </ul>
                </div>
            </section>
        </div>

        <section class="k-wrap k-block sheet">
            <h2 class="k-h2">Experiencia</h2>
            <ul class="work">
                <li v-for="item in trajectory.work" :key="item.title">
                    <h3>{{ item.title }}</h3>
                    <p>{{ item.text }}</p>
                </li>
            </ul>
        </section>

        <section class="sand">
            <div class="k-wrap k-block sheet">
                <h2 class="k-h2">Formación</h2>
                <ol class="years">
                    <li v-for="item in education" :key="item.text">
                        <span class="year">{{ item.year }}</span>
                        <span>{{ item.text }}</span>
                    </li>
                </ol>
            </div>
        </section>

        <section class="k-wrap k-block sheet">
            <h2 class="k-h2">Publicaciones</h2>
            <ol class="years">
                <li v-for="item in trajectory.publications" :key="item.text">
                    <span class="year">{{ item.year }}</span>
                    <span>{{ item.text }}</span>
                </li>
            </ol>
            <p class="member">{{ trajectory.memberships }}</p>
        </section>

        <section class="sand">
            <div class="k-wrap k-block sheet">
                <h2 class="k-h2">El currículum completo</h2>
                <div>
                    <p class="cv-lead">
                        Con cursos, ponencias y congresos desde 1996. Lo suelen pedir abogados y
                        juzgados.
                    </p>
                    <a :href="cvUrl" class="k-button outline" target="_blank" rel="noopener"
                        >Descargar el CV (PDF, 7 páginas)</a
                    >
                </div>
            </div>
        </section>
    </ConsultaShell>
</template>
<!-- eslint-enable better-tailwindcss/no-unknown-classes, vue/max-lines-per-block -->

<script setup lang="ts">
import ConsultaShell from "~/lab2/c/ConsultaShell.vue";
import { cvUrl, intro, portrait, trajectory } from "~/lab2/content";

const education = trajectory.education.toSorted((a, b) => b.year.localeCompare(a.year));

useHead({ title: "E · Sobre mí · Lab 2" });
</script>

<style scoped>
.cv-lead {
    margin-bottom: 1.25rem;
    max-width: 34rem;
}
.sheet {
    display: grid;
    gap: 1.5rem;
}
@media (min-width: 900px) {
    .sheet {
        grid-template-columns: 16rem minmax(0, 46rem);
        gap: 4rem;
    }
}
.work {
    display: grid;
    gap: 1.75rem;
}
@media (min-width: 700px) {
    .work {
        grid-template-columns: 1fr 1fr;
        gap: 2rem 2.5rem;
    }
}
.work li {
    padding-top: 1rem;
    border-top: 1.5px solid var(--ink);
}
.work h3 {
    font-family: var(--display, "Young Serif", Georgia, serif);
    font-size: 1.3125rem;
    line-height: 1.25;
    margin-bottom: 0.35rem;
}
.work p {
    color: var(--muted);
}
.years li {
    display: grid;
    grid-template-columns: 4rem 1fr;
    gap: 1rem;
    padding-block: 0.75rem;
    border-top: 1px solid var(--line);
}
.sand .years li {
    border-color: var(--line);
}
.year {
    font-weight: 600;
    font-variant-numeric: tabular-nums;
}
.member {
    grid-column: 2;
    margin-top: 1rem;
    color: var(--muted);
    font-size: 1rem;
}
@media (max-width: 899px) {
    .member {
        grid-column: auto;
    }
}
.sand {
    background: var(--sand);
}
</style>
