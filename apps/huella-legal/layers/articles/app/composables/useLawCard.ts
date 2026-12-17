import { useEventListener } from "@vueuse/core";

const OPEN_DELAY = 150;
const CLOSE_DELAY = 200;

const toCitation = ({ target }: Event): HTMLAnchorElement | null =>
    target instanceof Element ? target.closest<HTMLAnchorElement>("a[data-law]") : null;

/** Opens the law a citation names on hover, focus or tap; a mouse click follows the link. */
export const useLawCard = (prose: Readonly<Ref<HTMLElement | null>>) => {
    const citation = shallowRef<HTMLAnchorElement>();
    const open = ref(false);
    let timer: ReturnType<typeof setTimeout> | undefined;
    let pointerType = "";

    const keepOpen = (): void => clearTimeout(timer);

    const show = (target: HTMLAnchorElement, delay = 0): void => {
        clearTimeout(timer);
        timer = setTimeout(() => {
            citation.value = target;
            open.value = true;
        }, delay);
    };

    const close = (): void => {
        clearTimeout(timer);
        timer = setTimeout(() => {
            open.value = false;
        }, CLOSE_DELAY);
    };

    const onPointerDown = (event: PointerEvent): void => {
        ({ pointerType } = event);
    };

    const onPointerOver = (event: PointerEvent): void => {
        const target = toCitation(event);

        if (target && event.pointerType === "mouse") show(target, OPEN_DELAY);
    };

    const onPointerOut = (event: PointerEvent): void => {
        if (toCitation(event) && event.pointerType === "mouse") close();
    };

    const onFocusIn = (event: FocusEvent): void => {
        const target = toCitation(event);

        if (target?.matches(":focus-visible")) show(target);
    };

    // A finger can't hover, so its tap opens the card, which carries the link
    const onClick = (event: MouseEvent): void => {
        const target = toCitation(event);

        if (!target || pointerType !== "touch") return;

        event.preventDefault();
        show(target);
    };

    useEventListener(prose, "pointerdown", onPointerDown);
    useEventListener(prose, "pointerover", onPointerOver);
    useEventListener(prose, "pointerout", onPointerOut);
    useEventListener(prose, "focusin", onFocusIn);
    useEventListener(prose, "focusout", close);
    useEventListener(prose, "click", onClick);

    onBeforeUnmount(() => clearTimeout(timer));

    return { citation, open, keepOpen, close };
};
