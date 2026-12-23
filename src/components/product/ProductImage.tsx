import { productImage } from "@/lib/product-images.ts";

/** Box per size, in px. The image fills it with object-fit: contain and stands on the box's bottom edge. */
const BOX = {
  row: { width: 56, height: 74 },
  feature: { width: 152, height: 200 },
  hero: { width: 243, height: 320 },
} as const;

export type ProductImageSize = keyof typeof BOX;

type Props = {
  /** Supplement id, as in supplements.ts. */
  id: string;
  size?: ProductImageSize;
  /** Leave empty when the name is already next to the image. */
  alt?: string;
  className?: string;
};

/**
 * A product cutout: no background, no frame, usable on any colour. All cutouts share one canvas,
 * baseline and relative scale, so two of these side by side line up without extra CSS.
 */
export function ProductImage({ id, size = "row", alt = "", className }: Props) {
  const img = productImage(id);
  if (!img) return null;
  const box = BOX[size];
  return (
    // eslint-disable-next-line @next/next/no-img-element -- small local transparent WebP; next/image would add a wrapper and a loader for no gain
    <img
      src={img.src}
      alt={alt}
      width={box.width}
      height={box.height}
      decoding="async"
      draggable={false}
      data-product-image={id}
      data-match={img.match.level}
      className={className}
      style={{
        width: box.width,
        height: box.height,
        flexShrink: 0,
        objectFit: "contain",
        objectPosition: "50% 100%",
      }}
    />
  );
}
