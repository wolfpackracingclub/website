import { defineField, defineType } from "sanity";
import { ImageIcon } from "@sanity/icons/Image";
import { CARD_RATIO, fitsCard } from "@/lib/cardPhoto";
import { requireAltText } from "./photo";

// A tall card with text on top of a photo.
export const photoCard = defineType({
  name: "photoCard",
  type: "object",
  icon: ImageIcon,
  fields: [
    defineField({ name: "title", type: "string", validation: (rule) => rule.required() }),
    defineField({
      name: "subtitle",
      type: "string",
      description: 'Optional. A short line under the title, e.g. "Sundays, Nov – April".',
    }),
    defineField({
      name: "description",
      type: "text",
      rows: 3,
      description: "Optional. Shown at the bottom of the card.",
      validation: (rule) =>
        rule.max(120).warning("Keep this under 120 letters, so it doesn't cover the photo."),
    }),
    defineField({
      name: "photo",
      type: "photo",
      description:
        "A tall photo (3:4), at least 760 × 1000px. White text goes over the top and bottom, so pick one that is dark and plain there. Use the crop tool to see how it looks as a card.",
      options: { hotspot: { previews: [{ title: "Card", aspectRatio: CARD_RATIO }] } },
      validation: (rule) => [
        rule.required().assetRequired().custom(requireAltText),
        rule.custom(fitsCard).warning(),
      ],
    }),
  ],
  preview: { select: { title: "title", subtitle: "subtitle", media: "photo" } },
});
