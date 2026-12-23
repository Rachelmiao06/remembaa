// Product cutouts: an isolated bottle on a transparent background, with where it came from.
// Made by scripts/packshots/ (local background removal, nothing generated or repainted).
// An image shows what the package looks like. It never verifies a dose or a formulation:
// amounts and their status live in supplements.ts.

export type ProductImageId = "multivitamin" | "omega" | "biosil" | "magnesium" | "theanine";

export type ProductImageSource = "manufacturer" | "retailer" | "owner-photo";

export type ProductImageMatchLevel =
  | "exact"
  /** Same product, strength and count, same layout and colours; a line of label copy was revised. */
  | "same-product-label-revision"
  | "same-product-different-count"
  | "owner-photo"
  | "needs-photo";

export type ProductImage = {
  /** Transparent WebP, served from /public. A PNG with the same name sits next to it. */
  src: string;
  width: number;
  height: number;
  source: ProductImageSource;
  /** The image file that was downloaded. Empty for the owner's own photo. */
  sourceUrl: string;
  /** The page the image was found on. */
  sourcePage: string;
  retrievedOn: string;
  /** One honest line about usage rights. */
  rights: string;
  match: { level: ProductImageMatchLevel; notes: string };
  /** Always false: matching a package picture says nothing about the dose inside. */
  verifiesDose: false;
};

const RETRIEVED = "2026-12-22";
const RETAILER_RIGHTS =
  "Retailer listing image of the manufacturer's packaging, used in a private prototype; permission not obtained.";
const WFM = "https://www.wholefoodsmarket.com/grocery/product/";
const CDN = "https://m.media-amazon.com/images/I/";

/** Every cutout shares this canvas, baseline and relative scale, so they line up without per-image CSS. */
export const PRODUCT_CANVAS = { width: 760, height: 1000, baseline: 960 } as const;

function cutout(
  id: ProductImageId,
  image: string,
  page: string,
  level: ProductImageMatchLevel,
  notes: string,
): ProductImage {
  return {
    src: `/assets/products/${id}.webp`,
    width: PRODUCT_CANVAS.width,
    height: PRODUCT_CANVAS.height,
    source: "retailer",
    sourceUrl: `${CDN}${image}.jpg`,
    sourcePage: `${WFM}${page}`,
    retrievedOn: RETRIEVED,
    rights: RETAILER_RIGHTS,
    match: { level, notes },
    verifiesDose: false,
  };
}

export const PRODUCT_IMAGES: Record<ProductImageId, ProductImage> = {
  multivitamin: cutout(
    "multivitamin",
    "61BNC8x5RmL",
    "new-chapter-40-every-womans-one-daily-multivitamin-96-tablets-b00fbpevig",
    "exact",
    "Matches the owner's bottle: One Daily Every Woman's Multivitamin 40+, Methylated Folate & B12 band, 96 vegetarian tablets seal, purple label on amber glass, white cap.",
  ),
  omega: cutout(
    "omega",
    "61uUAD4nP5L",
    "lemon-ultimate%20omega%2C%2060%20ct-b004gewjve",
    "exact",
    "Matches the owner's bottle: Ultimate Omega, 'in fish gelatin soft gels' band, 1280 mg Omega-3s per 2 soft gels, 60 soft gels, lemon. The owner's bottle was photographed without its cap; this image has the cap on. Cut from a 1000 px image that also showed the carton, so it is the lowest-resolution cutout.",
  ),
  biosil: cutout(
    "biosil",
    "61RJMlNJRuL",
    "biosil-biosil-capsules-collagen-generator-veggie-90-count-b0dtlmbh29",
    "exact",
    "Matches the visible part of the owner's bottle: white bottle, Advanced Collagen Generator, Hair / Skin / Nails, Clinically Proven, 90 original capsules, 1.5-month supply, ch-OSA seal. The owner's photo cuts off the left of the bottle, so that part of the label was not compared. The bottle was separated from the carton standing behind it.",
  ),
  magnesium: cutout(
    "magnesium",
    "61Xgqnjfe7L",
    "nordic-naturals-nordic-naturals-magnesium-glycinate-250mg-vegetarian-capsules-90-count-250mg-magnesium-per-serving-highly-bioavailable-glycinate-form-muscle-cardiovascular-support-non-gmo-30-servings-b0f55xdyry",
    "same-product-label-revision",
    "Same product, strength (250 mg magnesium per 3 capsules), count (90) and label layout. The benefit line differs: the owner's bottle ends '...and relaxation, cardiovascular health, and a healthy stress response', this image '...cardiovascular health, muscle relaxation, and mood balance'. The bottle touches the left edge of the source image.",
  ),
  theanine: cutout(
    "theanine",
    "71AvlLXF+JL",
    "B001EHBF5W",
    "exact",
    "Matches the owner's bottle: Jarrow Formulas Vegan Theanine 200, Extra Strength, 200 mg, 60 veggie capsules, General Wellness badge. The retailer image has loose capsules in front of the base, which stay in the cutout, and the bottle touches the left and bottom edges of the source image.",
  ),
};

export const PRODUCT_IMAGE_IDS = Object.keys(PRODUCT_IMAGES) as ProductImageId[];

/** The rectangular crops of the owner's photo that the cutouts replace. */
const OLD_CROPS: Record<string, { width: number; height: number }> = {
  multivitamin: { width: 395, height: 760 },
  omega: { width: 400, height: 720 },
  biosil: { width: 395, height: 835 },
  magnesium: { width: 420, height: 750 },
  theanine: { width: 400, height: 595 },
};

function isProductImageId(id: string): id is ProductImageId {
  return Object.hasOwn(PRODUCT_IMAGES, id);
}

/**
 * The cutout for a supplement. A supplement without one falls back to the old rectangular crop of
 * the owner's photo, marked needs-photo; an id with no image at all gives undefined.
 */
export function productImage(id: string): ProductImage | undefined {
  if (isProductImageId(id)) return PRODUCT_IMAGES[id];
  const crop = OLD_CROPS[id];
  if (!crop) return undefined;
  return {
    src: `/assets/supplements/${id}.jpg`,
    ...crop,
    source: "owner-photo",
    sourceUrl: "",
    sourcePage: "",
    retrievedOn: RETRIEVED,
    rights: "The owner's own photo.",
    match: { level: "needs-photo", notes: "Rectangular crop of the owner's photo; no cutout yet." },
    verifiesDose: false,
  };
}
