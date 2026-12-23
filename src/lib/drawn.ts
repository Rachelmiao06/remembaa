/**
 * The public web build shows plain drawn bottles (web-app/bottles/) where V2 has product photos: nobody gave permission to publish those.
 * A drawing is never offered as the picture of a product, so the wording and the lookup below follow this. Set only by web-app/build.mjs.
 */
export const DRAWN = process.env.NEXT_PUBLIC_DRAWN_BOTTLES === "1";
