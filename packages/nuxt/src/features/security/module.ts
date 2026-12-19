import { defu } from "defu";
import type { Feature } from "../../feature";

const HEADERS = {
    "Strict-Transport-Security": "max-age=31536000",
    "X-Content-Type-Options": "nosniff",
    "X-Frame-Options": "DENY",
    "Referrer-Policy": "strict-origin-when-cross-origin",
    "Permissions-Policy": "camera=(), microphone=(), geolocation=(), payment=(), usb=()",
    "Content-Security-Policy":
        "frame-ancestors 'none'; object-src 'none'; base-uri 'self'; form-action 'self'",
};

const security = {
    setup: (_options, nuxt) => {
        nuxt.options.routeRules = defu(nuxt.options.routeRules, { "/**": { headers: HEADERS } });
    },
} satisfies Feature<object>;

export default security;
