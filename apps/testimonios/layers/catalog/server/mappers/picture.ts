import type { Asset } from "@joinery/content";
import type { Picture } from "#layers/catalog/shared/types/Picture";

export const toPicture = (asset: Asset | undefined, fallbackAlt: string): Picture | undefined =>
    asset && {
        src: asset.url,
        alt: asset.alt || fallbackAlt,
        width: asset.width,
        height: asset.height,
    };
