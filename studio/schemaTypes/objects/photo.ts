import { defineType, type CustomValidator, type ImageValue } from "sanity";
import { ImageIcon } from "@sanity/icons/Image";

// Alt text lives on the photo itself (set once in the Media tab), so check it there.
// A field that sets its own `validation` replaces this type's, so it must add this
// too: `validation: (rule) => rule.required().custom(requireAltText)`.
export const requireAltText: CustomValidator<ImageValue | undefined> = async (value, context) => {
  const assetId = value?.asset?._ref;
  if (!assetId) return true;
  const altText = await context
    .getClient({ apiVersion: "2026-12-01" })
    .fetch<string | null>(`*[_id == $assetId][0].altText`, { assetId });
  return altText
    ? true
    : "This photo has no alt text. Open it in the Media tab and fill in Alt text.";
};

// Every image field uses this type. Photos are uploaded once in the Media tab;
// each use keeps its own crop and hotspot.
export const photo = defineType({
  name: "photo",
  type: "image",
  icon: ImageIcon,
  description: "Choose a photo from the Media tab. Its alt text is set there, once per photo.",
  options: { hotspot: true },
  validation: (rule) => rule.custom(requireAltText),
});
