import type { Ref } from "vue";

const MIN_ZOOM = 0.25;
const MAX_ZOOM = 1.25;
/** Below this a node's text is too small to read, so framing stops shrinking and pans instead. */
const READABLE_ZOOM = 0.75;
/** A press that moves further than this is a drag, and doesn't select what it started on. */
const DRAG_THRESHOLD = 4;
/** A mouse notch reports a deltaY near 100, against a trackpad's handful per event. */
const WHEEL_STEP = 25;

interface Point {
    x: number;
    y: number;
}

interface Camera extends Point {
    k: number;
}

const clampZoom = (k: number) => Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, k));

/** Centres the framed blocks as large as fits but never unreadable, keeping the anchor on screen. */
const framing = (box: DOMRect, nodes: Point[], anchor: Point | null): Camera => {
    const left = Math.min(...nodes.map(({ x }) => x));
    const top = Math.min(...nodes.map(({ y }) => y));
    const right = Math.max(...nodes.map(({ x }) => x + NODE_WIDTH));
    const bottom = Math.max(...nodes.map(({ y }) => y + NODE_HEIGHT));

    const k = clampZoom(
        Math.max(
            READABLE_ZOOM,
            Math.min(
                (box.width - PADDING * 2) / (right - left),
                (box.height - PADDING * 2) / (bottom - top),
            ),
        ),
    );

    const x = box.width / 2 - ((left + right) / 2) * k;
    const y = box.height / 2 - ((top + bottom) / 2) * k;
    if (!anchor) return { x, y, k };

    // A frame wider than the screen at readable zoom would otherwise centre the anchor away.
    const into = (at: number, size: number, room: number) =>
        Math.min(Math.max(at, PADDING), Math.max(room - PADDING - size * k, PADDING)) - at;

    return {
        x: x + into(x + anchor.x * k, NODE_WIDTH, box.width),
        y: y + into(y + anchor.y * k, NODE_HEIGHT, box.height),
        k,
    };
};

/** Dragging the map by its background; a press that barely moves stays a click. */
const useCameraDrag = (
    viewport: Ref<HTMLElement | null>,
    camera: Camera,
    stopEasing: () => void,
) => {
    const dragging = ref(false);
    let pressed: { x: number; y: number; cameraX: number; cameraY: number; id: number } | null =
        null;
    let dragged = false;

    const press = (event: PointerEvent) => {
        if (event.button !== 0) return;
        pressed = {
            x: event.clientX,
            y: event.clientY,
            cameraX: camera.x,
            cameraY: camera.y,
            id: event.pointerId,
        };
        dragged = false;
    };

    const move = (event: PointerEvent) => {
        if (pressed?.id !== event.pointerId) return;

        const dx = event.clientX - pressed.x;
        const dy = event.clientY - pressed.y;

        if (!dragged && Math.hypot(dx, dy) > DRAG_THRESHOLD) {
            dragged = true;
            dragging.value = true;
            stopEasing();
            viewport.value?.setPointerCapture(event.pointerId);
        }

        if (dragged) {
            camera.x = pressed.cameraX + dx;
            camera.y = pressed.cameraY + dy;
        }
    };

    const release = (event: PointerEvent) => {
        if (pressed && viewport.value?.hasPointerCapture(event.pointerId)) {
            viewport.value.releasePointerCapture(event.pointerId);
        }

        pressed = null;
        dragging.value = false;
    };

    return { dragging, wasDragged: () => dragged, press, move, release };
};

/** Pan and zoom over a laid-out graph, framing the blocks `frame` returns around its `anchor`. */
export const useGraphCamera = (
    viewport: Ref<HTMLElement | null>,
    frame: () => { nodes: Point[]; anchor: Point | null },
) => {
    const camera = reactive({ x: 0, y: 0, k: 1 });
    const easing = ref(false);
    let easeTimer: ReturnType<typeof setTimeout> | undefined;

    const ease = (animate: boolean) => {
        easing.value = animate;
        clearTimeout(easeTimer);
        if (animate) easeTimer = setTimeout(() => (easing.value = false), 500);
    };

    const fit = (animate: boolean) => {
        const box = viewport.value?.getBoundingClientRect();
        const { nodes, anchor } = frame();
        if (!box?.width || nodes.length === 0) return;

        ease(animate);
        Object.assign(camera, framing(box, nodes, anchor));
    };

    /** Zooms keeping the map point under `(px, py)` in place; the viewport's centre by default. */
    const zoomBy = (factor: number, px?: number, py?: number) => {
        const box = viewport.value?.getBoundingClientRect();
        if (!box) return;

        const cx = px ?? box.width / 2;
        const cy = py ?? box.height / 2;
        const k = clampZoom(camera.k * factor);

        ease(px === undefined);
        camera.x = cx - ((cx - camera.x) / camera.k) * k;
        camera.y = cy - ((cy - camera.y) / camera.k) * k;
        camera.k = k;
    };

    /** Pinch on a trackpad arrives as a ctrl-wheel; a plain wheel zooms only when `free`, since
     * otherwise it scrolls the page. */
    const wheel = (event: WheelEvent, free = false) => {
        if (!free && !event.ctrlKey && !event.metaKey) return;

        event.preventDefault();
        const box = viewport.value!.getBoundingClientRect();
        zoomBy(
            Math.exp(-Math.max(-WHEEL_STEP, Math.min(WHEEL_STEP, event.deltaY)) * 0.01),
            event.clientX - box.left,
            event.clientY - box.top,
        );
    };

    onBeforeUnmount(() => clearTimeout(easeTimer));

    return {
        camera,
        easing,
        ...useCameraDrag(viewport, camera, () => ease(false)),
        fit,
        zoomBy,
        wheel,
    };
};
