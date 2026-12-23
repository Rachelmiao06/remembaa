/* eslint-disable @next/next/no-img-element -- local cutouts with transparency; no optimizer in the prototype */
// The one way a screen shows a product. Main agent owns this file.
// It will delegate to the Product Imagery component once that lands; callers do not change.
const BOX = { row: "h-[72px] w-[52px]", feature: "h-[150px] w-[104px]", hero: "h-[300px] w-[200px]" } as const;

export type ProductSlotProps = { id: string; size?: keyof typeof BOX; alt?: string; className?: string };

export function ProductSlot({ id, size = "row", alt = "", className = "" }: ProductSlotProps) {
  return (
    <span className={`inline-flex shrink-0 items-end justify-center ${BOX[size]} ${className}`}>
      <img src={`/assets/products/${id}.webp`} alt={alt} className="max-h-full max-w-full object-contain" />
    </span>
  );
}
