import "lenis/dist/lenis.css";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

gsap.registerPlugin(ScrollTrigger);

/**
 * Smooth scrolling, stepped on GSAP's ticker so every scroll-driven tween reads the same scroll.
 * Provides `$lenis`, unset when the reader asked for reduced motion.
 */
export default defineNuxtPlugin((nuxtApp) => {
    const lenis = matchMedia("(prefers-reduced-motion: reduce)").matches
        ? undefined
        : new Lenis({ autoRaf: false });

    if (lenis) {
        lenis.on("scroll", () => ScrollTrigger.update());
        gsap.ticker.add((time) => lenis.raf(time * 1000));
        gsap.ticker.lagSmoothing(0);

        // A glide still running when the route changes would carry on into the next page
        nuxtApp.hook("page:start", () =>
            lenis.scrollTo(lenis.scroll, { immediate: true, force: true }),
        );

        watch(useMenuOpen(), (open) => (open ? lenis.stop() : lenis.start()));
    }

    return { provide: { lenis } };
});
