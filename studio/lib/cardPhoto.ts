import type { CustomValidator, ImageValue } from "sanity";

// The shape of PhotoCard.astro (aspect-3/4), and the size it needs on sharp screens.
export const CARD_RATIO = 3 / 4;
const MIN_WIDTH = 760;
const MIN_HEIGHT = 1000;
const MIN_VISIBLE = 0.7;

// Use as a warning: whether a photo is big enough and close enough to the card's shape.
export const fitsCard: CustomValidator<ImageValue | undefined> = (value) => {
  // A photo's reference holds its size: image-<id>-1500x2000-webp.
  const size = value?.asset?._ref.match(/-(\d+)x(\d+)-/);
  if (!size) return true;
  const { left, right, top, bottom } = value?.crop ?? { left: 0, right: 0, top: 0, bottom: 0 };
  const width = Math.round(Number(size[1]) * (1 - left - right));
  const height = Math.round(Number(size[2]) * (1 - top - bottom));

  const ratio = width / height;
  const visible = Math.min(ratio, CARD_RATIO) / Math.max(ratio, CARD_RATIO);
  if (visible < MIN_VISIBLE) {
    return `Cards are tall (3:4), so only about ${Math.round(visible * 100)}% of this photo will show. Choose a taller photo, or check the "Card" preview in its crop tool.`;
  }
  if (width < MIN_WIDTH || height < MIN_HEIGHT) {
    return `This photo is ${width} × ${height}px after cropping, so it may look blurry. Use one that is at least ${MIN_WIDTH} × ${MIN_HEIGHT}px.`;
  }
  return true;
};
