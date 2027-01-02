import { defineField, defineType } from "sanity";
import { ImageIcon } from "@sanity/icons/Image";
import { requireAltText } from "./photo";

// A photo with text under it.
export const captionedPhoto = defineType({
  name: "captionedPhoto",
  type: "object",
  icon: ImageIcon,
  fields: [
    defineField({
      name: "photo",
      type: "photo",
      description:
        "Cropped to a little taller than a square. Use the crop tool to see how it looks.",
      // The shape in CaptionedPhotos.astro (aspect-41/46).
      options: { hotspot: { previews: [{ title: "On the page", aspectRatio: 41 / 46 }] } },
      validation: (rule) => rule.required().assetRequired().custom(requireAltText),
    }),
    defineField({
      name: "title",
      type: "string",
      description: 'A few words, e.g. "In the gym".',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "description",
      type: "text",
      rows: 3,
      description: "One or two sentences.",
      validation: (rule) => rule.required(),
    }),
  ],
  preview: { select: { title: "title", subtitle: "description", media: "photo" } },
});
