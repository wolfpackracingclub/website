import { defineArrayMember, defineField, defineType } from "sanity";
import { BlockElementIcon } from "@sanity/icons/BlockElement";

export const textCards = defineType({
  name: "textCards",
  type: "object",
  icon: BlockElementIcon,
  description: "Short texts in boxes, side by side.",
  fields: [
    defineField({ name: "heading", type: "string", validation: (rule) => rule.required() }),
    defineField({
      name: "cards",
      type: "array",
      description: "At least two; three fill a row. Drag to reorder.",
      of: [defineArrayMember({ type: "textCard" })],
      validation: (rule) => rule.required().min(2),
    }),
  ],
  preview: {
    select: { title: "heading" },
    prepare: ({ title }) => ({ title, subtitle: "Text cards" }),
  },
});
