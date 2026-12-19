import { EMAIL } from "../shared/constants";

const ADDRESS = "C/ Comte d'Urgell, 237, 7º 3ª";
const POSTAL_CODE = "08036";
const LOCALITY = "Barcelona";
const PHONE = "+34696444088";
const MAPS_QUERY = "Carrer del Comte d'Urgell 237, 08036 Barcelona";

export default defineAppConfig({
    site: {
        nav: [
            { key: "therapies", to: "therapies" },
            { key: "about", to: "about" },
            { key: "posts", to: "posts" },
        ],
        // Route names, which `localePath` turns into each language's path
        contactPage: "contact",
        legal: [
            { key: "legal", to: "legal" },
            { key: "privacy", to: "privacy" },
        ],
        contact: {
            phone: "+34 696 444 088",
            phoneHref: `tel:${PHONE}`,
            whatsapp: `https://wa.me/${PHONE.slice(1)}`,
            email: EMAIL,
            address: ADDRESS,
            city: `${POSTAL_CODE} ${LOCALITY}`,
            postalCode: POSTAL_CODE,
            locality: LOCALITY,
            maps: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(MAPS_QUERY)}`,
        },
    },
});
