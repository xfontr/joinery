import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { afterAll, beforeAll } from "vitest";

// ScrollTrigger keeps a bare `requestAnimationFrame` loop alive while enabled, and a lap landing
// after the environment's teardown fails the run; a later file sharing the module enables it again.
beforeAll(() => {
    gsap.registerPlugin(ScrollTrigger);
    // The first registration already enables it, and a second `enable()` leaks the first interval
    ScrollTrigger.disable();
    ScrollTrigger.enable();
});
afterAll(async () => {
    ScrollTrigger.disable(false, true);
    // The Nuxt boot loads its own ScrollTrigger, which only an import made after it reaches
    const app = await import("gsap/ScrollTrigger");
    app.ScrollTrigger.disable(false, true);
    // A native scroll leaves Lenis a 400 ms timer that reads `window`, gone once the file ends
    Lenis.get(document.documentElement)?.destroy();
});
