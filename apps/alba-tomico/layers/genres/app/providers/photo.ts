import { defineProvider } from "@nuxt/image/runtime";
import imagekit from "@nuxt/image/runtime/providers/imagekit";

/**
 * ImageKit, except that a rendition as wide as the photo's own file serves that file: the owner
 * exports already compressed, so resizing up or re-encoding at full size only adds bytes and loss.
 */
export default defineProvider<{ baseURL?: string }>({
    getImage: (src, { modifiers: all, ...options }, context) => {
        const { sourceWidth, ...modifiers }: typeof all & { sourceWidth?: number } = all;
        const width = Number(modifiers.width);

        if (typeof sourceWidth === "number" && width >= sourceWidth && !modifiers.blur) {
            return { url: src };
        }

        return imagekit().getImage(src, { ...options, modifiers }, context);
    },
});
