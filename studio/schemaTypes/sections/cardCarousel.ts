import { defineArrayMember, defineField, defineType } from "sanity";
import { InlineElementIcon } from "@sanity/icons/InlineElement";

export const cardCarousel = defineType({
  name: "cardCarousel",
  type: "object",
  icon: InlineElementIcon,
  description: "A row of photo cards that scrolls sideways.",
  fields: [
    defineField({ name: "heading", type: "string", validation: (rule) => rule.required() }),
    defineField({
      name: "description",
      type: "richText",
      description: "Optional. Select words to make them bold or link them.",
    }),
    defineField({
      name: "cards",
      type: "array",
      description: "At least three. Drag to reorder.",
      of: [defineArrayMember({ type: "photoCard" })],
      validation: (rule) => rule.required().min(3),
    }),
  ],
  preview: {
    select: { title: "heading", media: "cards.0.photo" },
    prepare: ({ title, media }) => ({ title, subtitle: "Card carousel", media }),
  },
});
