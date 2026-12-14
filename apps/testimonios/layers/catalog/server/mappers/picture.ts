import type { Asset } from "@joinery/content";
import type { Picture } from "#layers/catalog/shared/types/Picture";

// An image with no stored size can't reserve its box, so it is left out rather than shift the page
export const toPicture = (asset: Asset | undefined, fallbackAlt: string): Picture | undefined =>
    asset?.width && asset.height
        ? {
              src: asset.url,
              alt: asset.alt || fallbackAlt,
              width: asset.width,
              height: asset.height,
          }
        : undefined;
