import type { MaybeRefOrGetter, Ref } from "vue";
import type { Photo } from "#layers/genres/shared/types/Photo";

/**
 * The `src` of each photo whose rendition at `sizes` has decoded, so an effect shows only those.
 * Same `getSizes` call `GenresPhoto`'s `NuxtImg` makes, so the browser picks the same candidate.
 */
export const useLoadedPhotos = (
    photos: MaybeRefOrGetter<Photo[]>,
    sizes: string,
): Readonly<Ref<ReadonlySet<string>>> => {
    const $img = useImage();
    const loaded = ref(new Set<string>());

    const preload = ({ src, width, height }: Photo) => {
        const rendition = $img.getSizes(src, {
            sizes,
            modifiers: { width, height, sourceWidth: width, quality: $img.options.quality },
        });

        const image = new Image();

        image.sizes = rendition.sizes ?? "";
        image.srcset = rendition.srcset;
        image.src = rendition.src ?? src;

        image
            .decode()
            .then(() => loaded.value.add(src))
            // eslint-disable-next-line joinery/no-silent-catch -- a rendition that fails to decode is never shown, which is what the effect wants anyway
            .catch(() => {});
    };

    onMounted(() => {
        watch(
            () => toValue(photos),
            (next) => {
                for (const photo of next) if (!loaded.value.has(photo.src)) preload(photo);
            },
            { immediate: true },
        );
    });

    return loaded;
};
