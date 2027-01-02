import { defineArrayMember, defineField, defineType } from "sanity";
import { ImagesIcon } from "@sanity/icons/Images";

export const captionedPhotos = defineType({
  name: "captionedPhotos",
  type: "object",
  icon: ImagesIcon,
  description: "Three photos in a row, each with text under it.",
  fields: [
    defineField({ name: "heading", type: "string", validation: (rule) => rule.required() }),
    defineField({
      name: "items",
      title: "Photos",
      type: "array",
      description: "Exactly three. Drag to reorder.",
      of: [defineArrayMember({ type: "captionedPhoto" })],
      validation: (rule) => rule.required().length(3).error("Add exactly three photos."),
    }),
  ],
  preview: {
    select: { title: "heading", media: "items.0.photo" },
    prepare: ({ title, media }) => ({ title, subtitle: "Captioned photos", media }),
  },
});
