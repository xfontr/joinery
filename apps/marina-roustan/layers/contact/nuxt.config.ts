import { EMAIL } from "../../shared/constants";

export default defineNuxtConfig({
    runtimeConfig: {
        mail: {
            to: EMAIL,
        },
    },
});
