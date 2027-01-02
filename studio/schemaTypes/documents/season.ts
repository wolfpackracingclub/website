import { defineField, defineType } from "sanity";
import { CalendarIcon } from "@sanity/icons/Calendar";
import { requireAltText } from "@/schemaTypes/objects/photo";

export const season = defineType({
  name: "season",
  type: "document",
  icon: CalendarIcon,
  fields: [
    defineField({
      name: "title",
      type: "string",
      description: 'E.g. "Season 9".',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "years",
      type: "string",
      description:
        'Written like the photo tags in the Media tab, e.g. "2024-25". Seasons are sorted by this.',
      validation: (rule) =>
        rule.required().regex(/^\d{4}(-\d{2})?$/, { name: 'years, like "2024-25"' }),
    }),
    defineField({
      name: "description",
      type: "text",
      rows: 3,
      description: "One or two sentences about the season.",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "photo",
      type: "photo",
      description:
        "The team photo for the season. It's cropped to about a square, so use the crop tool to keep everyone in.",
      validation: (rule) => rule.required().assetRequired().custom(requireAltText),
    }),
  ],
  orderings: [
    { name: "newest", title: "Newest first", by: [{ field: "years", direction: "desc" }] },
  ],
  preview: { select: { title: "title", subtitle: "years", media: "photo" } },
});
