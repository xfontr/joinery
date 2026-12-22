<template>
    <div class="lab">
        <LabTop :nav />

        <HeroAlejar intro>
            <p class="eyebrow">Colección Testimonios para la Historia · desde 2003</p>
            <h1>La historia reciente de España, <em>en primera persona.</em></h1>
            <p>
                Presidentes, empresarios, científicos, artistas y deportistas:
                <b>más de 10.000 protagonistas</b> han dejado su testimonio en nuestros
                <b>52 libros</b>.
            </p>
            <div class="actions">
                <a class="btn solid" href="#protagonistas">Conozca a los protagonistas</a>
                <a class="btn ghost" href="#libros">Ver la colección</a>
            </div>
        </HeroAlejar>

        <section class="letter">
            <div class="wrap letter-grid">
                <div class="side">
                    <p class="eyebrow ink">La editorial</p>
                    Testimonios para la Historia, S.L. Editora. Fundada por Àngel Font, dirigida por
                    Àldric Font.
                </div>
                <div class="letter-body">
                    <p class="dc">
                        En estas páginas han dejado su testimonio dos presidentes del Gobierno,
                        <b>Adolfo Suárez</b> y <b>Leopoldo Calvo-Sotelo</b>; deportistas como
                        <b>Johan Cruyff</b> y dirigentes como <b>Joan Antoni Samaranch</b>; artistas
                        como <b>Josep Carreras</b> y <b>Ricard Bofill</b>; empresarios como
                        <b>Juan Roig</b> y <b>José Manuel Lara</b>; periodistas como
                        <b>Julia Otero</b> e <b>Iñaki Gabilondo</b>.
                    </p>
                    <p>
                        Junto a ellos, miles de profesionales —médicos, abogados, arquitectos,
                        rectores, emprendedores— que rara vez salen en los titulares y que, sin
                        embargo, tejen la historia del país década a década.
                    </p>
                    <p>
                        Cada volumen reúne sus voces en primera persona, en libros de gran formato
                        pensados para durar. Una verdadera lección de intrahistoria para el futuro.
                    </p>
                </div>
            </div>
        </section>

        <div class="wrap">
            <div class="figs">
                <div v-for="fig in figures" :key="fig.value">
                    <b>{{ fig.value }}</b><span>{{ fig.label }}</span>
                </div>
            </div>
        </div>

        <section class="block">
            <div class="wrap">
                <div class="head">
                    <p class="eyebrow">Lo que dicen de nuestra obra</p>
                    <h2>Jefes de Estado, presidentes y rectores han escrito sobre estos libros.</h2>
                </div>
                <div class="qtop">
                    <figure class="q-feature">
                        <blockquote>{{ featuredQuote.text }}</blockquote>
                        <figcaption class="cite">
                            <b>{{ featuredQuote.name }}</b><span>{{ featuredQuote.role }}</span>
                        </figcaption>
                    </figure>
                    <figure class="q-embassy">
                        <p class="q-label">Una carta que llegó a la Casa Blanca</p>
                        <blockquote>
                            {{ embassyLead }}<mark>{{ embassyMark }}</mark>
                        </blockquote>
                        <figcaption class="cite">
                            <b>{{ embassyQuote.name }}</b><span>{{ embassyQuote.role }}</span>
                        </figcaption>
                    </figure>
                </div>
                <ul class="q-grid">
                    <li v-for="quote in quotes" :key="quote.name">
                        <blockquote>{{ quote.text }}</blockquote>
                        <p class="cite">
                            <b>{{ quote.name }}</b><span>{{ quote.role }}</span>
                        </p>
                    </li>
                </ul>
            </div>
        </section>

        <section id="libros" class="block dark">
            <div class="wrap">
                <div class="head">
                    <p class="eyebrow">La colección</p>
                    <h2>Libros de gran formato, editados para perdurar.</h2>
                </div>
                <div class="feature">
                    <div class="art"><img :src="latest.cover" :alt="latest.title" /></div>
                    <div>
                        <p class="no"><small>Nº</small>19</p>
                        <p class="eyebrow new">Novedad · 2026</p>
                        <h3>{{ latest.title }}</h3>
                        <p class="sub">Inmobiliaria y construcción</p>
                        <p>
                            Más de noventa profesionales de todo el territorio nacional
                            —arquitectura, urbanismo, formación, alquiler y seguridad jurídica—
                            explican en primera persona la crisis que define esta década.
                        </p>
                        <a class="btn solid" href="#contacto">Solicitar un ejemplar</a>
                    </div>
                </div>
                <template v-for="shelf in shelves" :key="shelf.title">
                    <div class="shelf-title">
                        <h3>{{ shelf.title }}</h3>
                        <span>{{ shelf.note }}</span>
                    </div>
                    <ul class="shelf" :class="shelf.kind">
                        <li v-for="item in shelf.books" :key="item.title" class="book">
                            <div class="cover"><img :src="item.cover" alt="" /></div>
                            <span class="b-title">{{ item.title }}</span>
                            <span v-if="item.year" class="b-year">{{ item.year }}</span>
                        </li>
                    </ul>
                </template>
            </div>
        </section>

        <section id="protagonistas" class="block">
            <div class="wrap">
                <div class="tools">
                    <div class="head">
                        <p class="eyebrow">Nuestros protagonistas</p>
                        <h2>{{ found.length }} rostros de los 10.000.</h2>
                    </div>
                    <label class="search">
                        <input
                            v-model="query"
                            type="search"
                            placeholder="Busque un nombre o un cargo"
                            aria-label="Buscar protagonistas"
                        />
                    </label>
                </div>
                <ul class="people">
                    <li v-for="person in found" :key="person.img" class="person">
                        <div class="ptile" :title="`${person.name} · ${person.role}`">
                            <img :src="person.img" alt="" loading="lazy" />
                        </div>
                        <span class="p-name">{{ person.name }}</span>
                    </li>
                </ul>
            </div>
        </section>

        <section id="indice" class="block index">
            <div class="wrap">
                <div class="index-head">
                    <h2>
                        Índice <span class="pill">{{ people.length }}</span>
                    </h2>
                    <p>
                        Los protagonistas con retrato en nuestros archivos, de la A a la Z. Busque
                        el suyo, o el de alguien a quien conozca.
                    </p>
                    <label class="index-search">
                        <input
                            v-model="indexQuery"
                            type="search"
                            placeholder="Nombre, cargo o empresa"
                            aria-label="Buscar en el índice"
                        />
                    </label>
                </div>
                <nav class="letters-bar" aria-label="Letras">
                    <a v-for="group in groups" :key="group.letter" :href="`#l-${group.letter}`">
                        {{ group.letter }}
                    </a>
                </nav>
                <div class="az" :class="{ clipped: !all && !indexQuery }">
                    <section v-for="group in groups" :id="`l-${group.letter}`" :key="group.letter">
                        <h3>{{ group.letter }}</h3>
                        <ul>
                            <li v-for="person in group.people" :key="person.img">
                                <b>{{ person.name }}</b>
                                <span>{{ person.role }}</span>
                            </li>
                        </ul>
                    </section>
                    <p v-if="groups.length === 0" class="none">
                        Ningún protagonista coincide con «{{ indexQuery }}».
                    </p>
                </div>
                <button
                    v-if="!all && !indexQuery"
                    class="btn ink more"
                    type="button"
                    @click="all = true"
                >
                    Ver los {{ people.length }} nombres
                </button>
            </div>
        </section>

        <section id="reconocimientos" class="block thanks">
            <div class="wrap lgrid">
                <div class="head">
                    <p class="eyebrow">Reconocimientos</p>
                    <h2>Cartas recibidas</h2>
                    <p>
                        Cada volumen llega a las instituciones del país. Estas son algunas de las
                        respuestas, en sus propias palabras.
                    </p>
                </div>
                <ol class="letters">
                    <li v-for="item in letters" :key="item.date + item.name">
                        <time>{{ item.date }}</time>
                        <b>{{ item.name }}</b>
                        <span>{{ item.role }}</span>
                        <q>{{ item.text }}</q>
                    </li>
                </ol>
            </div>
        </section>

        <section id="fundador" class="block">
            <div class="wrap fgrid">
                <figure>
                    <img :src="founderPhoto" alt="Àngel Font con Xavier Trias" />
                    <figcaption>
                        Àngel Font, a la derecha, con Xavier Trias, exalcalde de Barcelona.
                    </figcaption>
                </figure>
                <div>
                    <p class="eyebrow">El fundador</p>
                    <h2>Àngel Font</h2>
                    <p class="lead">
                        Formado en la disciplina conventual de la Orden de Predicadores, fundó una
                        multinacional del sector fotográfico antes de dedicar casi tres décadas a
                        editar libros de historia.
                    </p>
                    <p>
                        En 2003 inició Testimonios para la Historia con
                        <i>La transición política española</i>, que reunió a sesenta personalidades
                        de toda España. Hoy la editorial está dirigida por su hijo,
                        <b>Àldric Font</b>.
                    </p>
                </div>
            </div>
        </section>

        <LabContact />
    </div>
</template>

<script setup lang="ts">
import {
    embassyQuote,
    featuredQuote,
    founderPhoto,
    letters,
    obra,
    people,
    personatges,
    quotes,
    testimonios,
} from "~/lab/fixtures";
import LabContact from "~/lab/LabContact.vue";
import HeroAlejar from "~/lab/hero/HeroAlejar.vue";
import LabTop from "~/lab/LabTop.vue";
import { fold, useLab } from "~/lab/useLab";

useLab("A", "Rostros");

const nav = [
    { href: "#protagonistas", label: "Protagonistas" },
    { href: "#indice", label: "Índice A–Z" },
    { href: "#libros", label: "La colección" },
    { href: "#reconocimientos", label: "Reconocimientos" },
    { href: "#fundador", label: "El fundador" },
    { href: "#contacto", label: "Contacto" },
];

const figures = [
    { value: "10.000", label: "protagonistas en nuestras páginas" },
    { value: "52", label: "libros publicados" },
    { value: "2.000.000", label: "ejemplares difundidos" },
    { value: "30", label: "años recopilando la historia" },
];

const MARK = "I have forwarded one of them, along with your letter, to President Obama.";
const embassyLead = embassyQuote.text.replace(MARK, "");
const embassyMark = MARK;

const [latest] = testimonios as [(typeof testimonios)[number]];

const shelves = [
    {
        title: "Testimonios para la Historia",
        note: "18 volúmenes · desde 2003",
        kind: "",
        books: testimonios,
    },
    { title: "Personatges de Catalunya", note: "21 volúmenes", kind: "sq", books: personatges },
    { title: "Obra de Àngel Font", note: "Novela y ensayo", kind: "nv", books: obra },
];

const indexQuery = ref("");
const all = ref(false);

/** The A–Z index: every portrait, grouped under its first letter and filtered by the search. */
const groups = computed(() => {
    const term = fold(indexQuery.value.trim());

    const matches = people
        .filter((person) => !term || fold(`${person.name} ${person.role}`).includes(term))
        .toSorted((first, second) => first.name.localeCompare(second.name, "es"));

    const byLetter = new Map<string, typeof people>();

    for (const person of matches) {
        const letter = fold(person.name).charAt(0).toUpperCase();
        byLetter.set(letter, [...(byLetter.get(letter) ?? []), person]);
    }

    return [...byLetter].map(([letter, list]) => ({ letter, people: list }));
});

const query = ref("");

const found = computed(() => {
    const term = fold(query.value.trim());

    return term
        ? people.filter((person) => fold(`${person.name} ${person.role}`).includes(term))
        : people;
});
</script>

<style scoped>
.eyebrow.ink {
    color: var(--ink);
}

.letter {
    padding: 88px 0 72px;
}

.letter-grid {
    display: grid;
    grid-template-columns: 3fr 9fr;
    gap: 56px;
}

.side {
    padding-top: 14px;
    font: 14px/1.5 var(--sans);
    color: var(--ink2);
    border-top: 2px solid var(--ink);
}

.letter-body {
    columns: 2;
    column-gap: 44px;
    font-size: 19px;
    line-height: 1.6;
}

.letter-body p + p {
    margin-top: 14px;
}

.letter-body b {
    font-weight: 600;
}

.dc::first-letter {
    float: left;
    margin: 8px 10px 0 0;
    font: 500 84px/0.78 var(--serif);
    color: var(--red);
}

.figs {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    background: var(--paper2);
    border-top: 1px solid var(--ink);
    border-bottom: 1px solid var(--rule);
}

.figs div {
    padding: 30px 22px 32px;
    border-left: 1px solid var(--rule);
}

.figs div:first-child {
    border: 0;
}

.figs b {
    display: block;
    margin-bottom: 8px;
    font: 400 clamp(36px, 3.8vw, 58px)/1 var(--serif);
    letter-spacing: -0.03em;
}

.figs span {
    font: 14px var(--sans);
    color: var(--ink2);
}

.qtop {
    display: grid;
    grid-template-columns: 7fr 5fr;
    gap: 64px;
    padding-bottom: 56px;
    margin-bottom: 48px;
    border-bottom: 1px solid var(--rule);
}

.q-feature blockquote {
    font: italic 400 clamp(28px, 3vw, 44px)/1.18 var(--serif);
    text-indent: -0.4em;
}

.q-feature blockquote::before {
    content: "“";
    color: var(--red);
}

.q-feature blockquote::after {
    content: "”";
    color: var(--red);
}

.cite {
    display: flex;
    flex-direction: column;
    max-width: 340px;
    padding-top: 12px;
    margin-top: 20px;
    border-top: 1.5px solid var(--ink);
}

.cite b {
    font: 600 15px var(--sans);
}

.cite span {
    font: 13px var(--sans);
    color: var(--ink2);
}

.q-embassy {
    align-self: end;
    padding: 26px 28px;
    background: var(--paper2);
    border-left: 3px solid var(--red);
}

.q-label {
    margin-bottom: 10px;
    font: 600 11px var(--sans);
    letter-spacing: 0.1em;
    text-transform: uppercase;
    color: var(--red);
}

.q-embassy blockquote,
.q-grid blockquote {
    font-size: 18px;
    line-height: 1.5;
}

.q-embassy .cite {
    border-top-width: 1px;
}

mark {
    font-weight: 600;
    background: none;
    box-shadow: inset 0 -0.42em 0 rgb(163 22 28 / 15%);
}

.q-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 44px 48px;
}

.q-grid blockquote::before {
    content: "“";
    display: block;
    height: 24px;
    font-size: 52px;
    line-height: 0.7;
    color: var(--red);
}

.q-grid .cite {
    border-top: 1px solid var(--rule);
}

.feature {
    display: grid;
    grid-template-columns: 6fr 5fr;
    gap: 64px;
    align-items: center;
    margin-bottom: 80px;
}

.art {
    padding: 24px;
    background: radial-gradient(60% 55% at 50% 45%, #3a3230 0%, rgb(18 16 16 / 0%) 70%);
}

.art img {
    width: auto;
    max-height: 560px;
    margin: 0 auto;
    filter: drop-shadow(0 36px 46px rgb(0 0 0 / 60%));
}

.no {
    margin-bottom: 20px;
    font: 300 clamp(88px, 10vw, 150px)/0.85 var(--serif);
    letter-spacing: -0.04em;
}

.no small {
    margin-right: 6px;
    font-size: 0.3em;
    vertical-align: top;
    color: var(--red-on-dark);
}

.eyebrow.new {
    color: var(--red-on-dark);
}

.feature h3 {
    font-size: clamp(32px, 3vw, 44px);
}

.sub {
    margin: 4px 0 18px;
    font: italic 24px var(--serif);
    color: var(--nink2);
}

.feature p:not(.no, .eyebrow, .sub) {
    max-width: 46ch;
    margin-bottom: 26px;
}

.shelf-title {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    padding-bottom: 12px;
    margin: 0 0 28px;
    border-bottom: 1px solid var(--nrule);
}

.shelf-title h3 {
    font-size: 26px;
}

.shelf-title span {
    font: 13px var(--sans);
    color: var(--nink2);
}

.shelf {
    display: grid;
    grid-template-columns: repeat(9, 1fr);
    gap: 32px 18px;
    margin-bottom: 64px;
}

.shelf > li {
    min-width: 0;
}

.cover {
    display: flex;
    align-items: flex-end;
    justify-content: center;
    aspect-ratio: 3 / 4;
}

.cover img {
    width: auto;
    max-height: 100%;
    filter: drop-shadow(0 14px 16px rgb(0 0 0 / 55%));
}

.b-title {
    display: block;
    margin-top: 12px;
    font-size: 14px;
    line-height: 1.3;
    overflow-wrap: break-word;
}

.b-year {
    font: 12px var(--sans);
    color: var(--nink2);
}

.shelf.sq {
    grid-template-columns: repeat(11, 1fr);
}

.shelf.sq .cover {
    aspect-ratio: 1;
}

.shelf.nv {
    grid-template-columns: repeat(12, 1fr);
    margin-bottom: 0;
}

.tools {
    display: flex;
    flex-wrap: wrap;
    align-items: end;
    justify-content: space-between;
    gap: 24px;
    padding-bottom: 20px;
    margin-bottom: 36px;
    border-bottom: 1px solid var(--ink);
}

.tools .head {
    margin: 0;
}

.search {
    display: flex;
    align-items: center;
    min-width: 320px;
    padding: 0 14px;
    background: #fff;
    border: 1.5px solid var(--ink);
}

.search input {
    flex: 1;
    height: 46px;
    font: 15px var(--sans);
    background: none;
    border: 0;
    outline: 0;
}

.people {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(96px, 1fr));
    gap: 22px 12px;
}

.person {
    min-width: 0;
}

.ptile {
    aspect-ratio: 4 / 5;
    overflow: hidden;
    background: #2b2724;
    cursor: pointer;
}

.ptile img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: 50% 20%;
    filter: grayscale(1) sepia(0.2);
    transition:
        filter 0.35s,
        transform 0.35s;
}

.ptile:hover img {
    filter: none;
    transform: scale(1.06);
}

.p-name {
    display: block;
    margin-top: 7px;
    font: 600 13px/1.25 var(--serif);
    overflow-wrap: break-word;
}

.thanks {
    background: var(--paper2);
    border-top: 1px solid var(--rule);
}

.lgrid {
    display: grid;
    grid-template-columns: 4fr 8fr;
    gap: 72px;
    align-items: start;
}

.lgrid .head {
    position: sticky;
    top: 110px;
}

.letters {
    border-top: 1px solid var(--ink);
}

.letters li {
    display: grid;
    grid-template-columns: 110px 1fr;
    gap: 4px 24px;
    padding: 22px 0;
    border-bottom: 1px solid var(--rule);
}

.letters time {
    grid-row: 1 / span 3;
    padding-top: 4px;
    font: 600 13px var(--sans);
    color: var(--ink2);
}

.letters b {
    font: 500 24px var(--serif);
}

.letters span {
    font: 13px var(--sans);
    color: var(--ink2);
}

.letters q {
    margin-top: 6px;
    font: italic 18px/1.5 var(--serif);
}

.fgrid {
    display: grid;
    grid-template-columns: 6fr 5fr;
    gap: 72px;
    align-items: center;
}

.fgrid img {
    width: 100%;
    aspect-ratio: 4 / 3.2;
    object-fit: cover;
    filter: grayscale(1) sepia(0.15);
}

.fgrid figcaption {
    margin-top: 10px;
    font: 13px var(--sans);
    color: var(--ink2);
}

.fgrid h2 {
    margin-bottom: 22px;
    font-size: clamp(48px, 5vw, 80px);
}

.lead {
    margin-bottom: 16px;
    font-size: 22px;
    line-height: 1.45;
}

.fgrid p + p {
    margin-top: 14px;
    color: var(--ink2);
}

.index {
    background: var(--paper2);
    border-top: 1px solid var(--rule);
}

.index-head {
    display: grid;
    grid-template-columns: auto 1fr auto;
    gap: 16px 48px;
    align-items: end;
    padding-bottom: 24px;
    border-bottom: 2px solid var(--ink);
}

.index-head h2 {
    display: flex;
    align-items: center;
    gap: 16px;
    font-size: clamp(56px, 7vw, 112px);
}

.pill {
    padding: 4px 14px;
    font: 600 18px var(--sans);
    letter-spacing: 0;
    color: var(--paper);
    background: var(--red);
    border-radius: 999px;
}

.index-head p {
    max-width: 40ch;
    color: var(--ink2);
}

.index-search {
    display: flex;
    min-width: 300px;
    padding: 0 14px;
    background: #fff;
    border: 1.5px solid var(--ink);
}

.index-search input {
    flex: 1;
    height: 50px;
    font: 16px var(--sans);
    background: none;
    border: 0;
    outline: 0;
}

.letters-bar {
    display: flex;
    flex-wrap: wrap;
    gap: 4px;
    padding: 16px 0;
    font: 600 16px var(--sans);
}

.letters-bar a {
    display: grid;
    place-items: center;
    min-width: 36px;
    height: 36px;
    text-decoration: none;
    border: 1px solid var(--rule);
}

.letters-bar a:hover {
    color: #fff;
    background: var(--ink);
}

.az {
    columns: 3;
    column-gap: 48px;
    padding-top: 16px;
}

.az.clipped {
    max-height: 980px;
    overflow: hidden;
    mask-image: linear-gradient(#000 80%, transparent);
}

.az section {
    break-inside: avoid-column;
    margin-bottom: 24px;
}

.az h3 {
    margin-bottom: 8px;
    font: 500 40px/1 var(--serif);
    color: var(--red);
}

.az li {
    display: flex;
    flex-direction: column;
    padding: 7px 0;
    break-inside: avoid;
    border-bottom: 1px solid var(--rule);
}

.az li b {
    font: 600 17px/1.3 var(--serif);
}

.az li span {
    font: 14px/1.35 var(--sans);
    color: var(--ink2);
}

.none {
    font-size: 20px;
}

.more {
    margin-top: 24px;
}

@media (width <= 1024px) {
    .index-head {
        grid-template-columns: 1fr;
    }

    .az {
        columns: 2;
    }

    .letter-grid,
    .qtop,
    .feature,
    .lgrid,
    .fgrid {
        grid-template-columns: 1fr;
    }

    .lgrid .head {
        position: static;
    }

    .q-grid {
        grid-template-columns: 1fr 1fr;
    }

    .shelf {
        grid-template-columns: repeat(5, 1fr);
    }

    .shelf.sq,
    .shelf.nv {
        grid-template-columns: repeat(6, 1fr);
    }
}

@media (width <= 640px) {
    .index-search {
        min-width: 0;
    }

    .az {
        columns: 1;
    }

    .az.clipped {
        max-height: 720px;
    }

    .letter-body {
        columns: 1;
    }

    .figs {
        grid-template-columns: 1fr 1fr;
    }

    .figs div:nth-child(3) {
        border: 0;
    }

    .figs div:nth-child(n + 3) {
        border-top: 1px solid var(--rule);
    }

    .q-grid {
        grid-template-columns: 1fr;
    }

    .shelf {
        grid-template-columns: repeat(3, 1fr);
    }

    .shelf.sq,
    .shelf.nv {
        grid-template-columns: repeat(4, 1fr);
    }

    .people {
        grid-template-columns: repeat(3, 1fr);
    }

    .search {
        width: 100%;
        min-width: 0;
    }

    .letters li {
        grid-template-columns: 1fr;
    }

    .letters time {
        grid-row: auto;
    }
}
</style>
