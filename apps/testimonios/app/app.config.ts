const PHONE = "+34931599477";

export default defineAppConfig({
    site: {
        contact: {
            phone: "931 599 477",
            phoneHref: `tel:${PHONE}`,
            email: "direccio@testimoniosparalahistoria.com",
            address: "Villarroel 216–218, 5º 2ª · 08036 Barcelona",
        },
        // Route names; the header leaves out any whose page isn't built yet
        nav: [
            { key: "home", to: "index" },
            { key: "protagonists", to: "nuestros-protagonistas" },
            { key: "books", to: "libros" },
            { key: "prologues", to: "prologos" },
            { key: "recognitions", to: "reconocimientos" },
            { key: "contact", to: "contacto" },
        ],
        // The footer lists them all; the header's icons only those marked `header`
        social: [
            {
                label: "Instagram",
                icon: "i-lucide-instagram",
                to: "https://www.instagram.com/testimoniosparalahistoria/",
            },
            {
                label: "LinkedIn",
                icon: "i-lucide-linkedin",
                to: "https://www.linkedin.com/company/testimonios-para-la-historia",
                header: true,
            },
            { label: "X", icon: "i-lucide-twitter", to: "https://x.com/testimoniosedSL" },
            {
                label: "YouTube",
                icon: "i-lucide-youtube",
                to: "https://www.youtube.com/@testimoniosparalahistoria",
            },
        ],
    },
});
