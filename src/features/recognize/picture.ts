import { DRAWN } from "../../lib/drawn.ts";
import type { ProductImageId } from "@/lib/product-images";

/**
 * The one label whose front was compared with a cutout we have and is the same: Jarrow Theanine 200, 60 capsules (label scan at NIH, 2026-12-22).
 * The other four are left out on purpose. Multivitamin and Ultimate Omega: the label in the data is another printing than the cutout.
 * BioSil 90 and Nordic Magnesium Glycinate: that package is not in the data.
 */
const SAME_FRONT: Record<number, ProductImageId> = { 307738: "theanine" };

/** A picture for exactly this label, or null. Null is an empty place, never a similar bottle. */
export const pictureOf = (dsldId: number): ProductImageId | null => (DRAWN ? null : SAME_FRONT[dsldId] ?? null);
