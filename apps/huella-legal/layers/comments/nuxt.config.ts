export default defineNuxtConfig({
    runtimeConfig: {
        comments: {
            username: "",
            applicationPassword: "",
        },
    },

    joinery: {
        env: { comments: ["NUXT_COMMENTS_USERNAME", "NUXT_COMMENTS_APPLICATION_PASSWORD"] },
    },
});
