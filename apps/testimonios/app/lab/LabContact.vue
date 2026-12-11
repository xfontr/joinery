<template>
    <section id="contacto" class="contact">
        <div class="wrap cgrid">
            <div>
                <p class="eyebrow">Contacto</p>
                <h2><slot name="title">Hablemos.</slot></h2>
                <p class="muted">
                    <slot>
                        Si nuestro equipo se ha puesto en contacto con usted, o desea formar parte
                        de una próxima edición, estaremos encantados de atenderle.
                    </slot>
                </p>
                <a class="phone" href="tel:+34931599477">931 599 477</a>
                <p class="address">
                    direccio@testimoniosparalahistoria.com<br />
                    Villarroel 216–218, 5º 2ª · 08036 Barcelona
                </p>
            </div>
            <form novalidate @submit.prevent="send">
                <label>Nombre<input v-model="name" required /></label>
                <label>Correo electrónico<input v-model="email" type="email" required /></label>
                <label>Mensaje<textarea v-model="message" rows="5" required /></label>
                <button class="btn" type="submit">Enviar mensaje</button>
                <p class="form-status" role="status">{{ status }}</p>
            </form>
        </div>
    </section>
    <footer>
        <div class="wrap">
            <span>© 2026 Testimonios para la Historia, S.L. Editora</span>
            <span>LinkedIn · Instagram · YouTube · X</span>
        </div>
    </footer>
</template>

<script setup lang="ts">
const name = ref("");
const email = ref("");
const message = ref("");
const status = ref("");

const send = (): void => {
    const ok = name.value && /\S@\S/.test(email.value) && message.value;
    status.value = ok
        ? "Gracias. Le responderemos en breve."
        : "Complete nombre, correo y mensaje.";
    if (ok) name.value = email.value = message.value = "";
};
</script>

<style scoped>
.contact {
    padding: 96px 0;
    background: var(--ink);
    color: var(--nink);
}

.cgrid {
    display: grid;
    grid-template-columns: 6fr 5fr;
    gap: 72px;
}

h2 {
    font-size: clamp(48px, 5vw, 80px);
}

.eyebrow,
.muted {
    color: var(--nink2);
}

.muted {
    max-width: 44ch;
    margin-top: 14px;
}

.phone {
    display: inline-block;
    margin: 32px 0 24px;
    font: 400 clamp(40px, 4vw, 60px)/1 var(--serif);
    text-decoration: none;
    border-bottom: 2px solid var(--red-on-dark);
}

.address {
    font: 16px/1.6 var(--sans);
}

form {
    display: grid;
    gap: 16px;
    padding: 36px;
    background: var(--night2);
}

label {
    display: grid;
    gap: 6px;
    font: 15px var(--sans);
}

input,
textarea {
    padding: 12px 14px;
    font: 16px var(--sans);
    color: #fff;
    background: var(--night);
    border: 1px solid #57504b;
}

form .btn {
    justify-self: start;
    color: var(--ink);
    background: var(--nink);
    border-color: var(--nink);
}

form .btn:hover {
    color: #fff;
    background: var(--red);
    border-color: var(--red);
}

.form-status {
    min-height: 1.3em;
    font: 15px var(--sans);
}

footer {
    padding: 32px 0;
    font: 14px var(--sans);
    color: var(--nink2);
    background: var(--night);
}

footer .wrap {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    gap: 12px;
}

@media (width <= 1024px) {
    .cgrid {
        grid-template-columns: 1fr;
    }
}

@media (width <= 640px) {
    .contact {
        padding: 64px 0;
    }

    form {
        padding: 24px;
    }
}
</style>
