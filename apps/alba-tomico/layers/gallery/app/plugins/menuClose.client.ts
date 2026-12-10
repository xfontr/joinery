/** Closes the full menu once a navigation from it settles, including onto the page already shown. */
export default defineNuxtPlugin(() => {
    const open = useMenu();

    useRouter().afterEach(() => {
        open.value = false;
    });
});
