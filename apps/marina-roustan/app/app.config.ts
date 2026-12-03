const ADDRESS = "C/ Comte d'Urgell, 237, 7º 3ª";
const CITY = "08036 Barcelona";
const PHONE = "+34696444088";
const MAPS_QUERY = "Carrer del Comte d'Urgell 237, 08036 Barcelona";

export default defineAppConfig({
    site: {
        nav: [
            { key: "therapies", to: "/terapias/" },
            { key: "about", to: "/sobre-mi/" },
            { key: "posts", to: "/publicaciones/" },
        ],
        contactPage: "/contacto/",
        legal: [
            { key: "legal", to: "/aviso-legal/" },
            { key: "privacy", to: "/privacidad/" },
        ],
        contact: {
            phone: "+34 696 444 088",
            phoneHref: `tel:${PHONE}`,
            whatsapp: `https://wa.me/${PHONE.slice(1)}`,
            email: "marinaroustan@marinaroustan.com",
            address: ADDRESS,
            city: CITY,
            maps: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(MAPS_QUERY)}`,
        },
    },
});
