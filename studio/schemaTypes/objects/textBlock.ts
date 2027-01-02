import { defineArrayMember, defineField, defineType } from "sanity";
import { TextIcon } from "@sanity/icons/Text";

// Shared with `textSection`, which shows the same fields across the whole page.
export const textBlockFields = [
  defineField({ name: "heading", type: "string", validation: (rule) => rule.required() }),
  defineField({
    name: "description",
    type: "richText",
    description: "Optional. Select words to make them bold or link them.",
  }),
  defineField({
    name: "checklist",
    type: "array",
    description: "Optional. Short points, each shown with a tick.",
    of: [defineArrayMember({ type: "string", validation: (rule) => rule.required() })],
  }),
  defineField({
    name: "buttons",
    type: "array",
    description: "Optional, up to two. Primary is solid blue and secondary is outlined.",
    of: [defineArrayMember({ type: "button" })],
    validation: (rule) => rule.max(2),
  }),
];

// A heading with optional text, checklist and buttons. Used inside `splitSection`.
export const textBlock = defineType({
  name: "textBlock",
  title: "Text",
  type: "object",
  icon: TextIcon,
  fields: textBlockFields,
  preview: {
    select: { title: "heading" },
    prepare: ({ title }) => ({ title, subtitle: "Text" }),
  },
});
