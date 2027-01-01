import { defineArrayMember, defineField, defineType } from "sanity";
import { TextIcon } from "@sanity/icons/Text";

// A heading with optional text, checklist and buttons. Used inside sections.
export const textBlock = defineType({
  name: "textBlock",
  title: "Text",
  type: "object",
  icon: TextIcon,
  fields: [
    defineField({ name: "heading", type: "string", validation: (rule) => rule.required() }),
    defineField({
      name: "description",
      type: "array",
      description: "Optional. Select words to make them bold or link them.",
      of: [
        defineArrayMember({
          type: "block",
          styles: [{ title: "Normal", value: "normal" }],
          lists: [],
          marks: {
            decorators: [{ title: "Bold", value: "strong" }],
            annotations: [{ type: "textLink" }],
          },
        }),
      ],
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
  ],
  preview: {
    select: { title: "heading" },
    prepare: ({ title }) => ({ title, subtitle: "Text" }),
  },
});
