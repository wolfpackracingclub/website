import { defineArrayMember, defineField, defineType } from "sanity";
import { UlistIcon } from "@sanity/icons/Ulist";

// A column of links under a heading, used in the footer.
export const linkGroup = defineType({
  name: "linkGroup",
  type: "object",
  icon: UlistIcon,
  fields: [
    defineField({ name: "heading", type: "string", validation: (rule) => rule.required() }),
    defineField({
      name: "links",
      type: "array",
      description: "Shown in this order. Drag to reorder.",
      of: [defineArrayMember({ type: "link" })],
      validation: (rule) => rule.required().min(1),
    }),
  ],
  preview: {
    select: { title: "heading", first: "links.0.label", second: "links.1.label" },
    prepare: ({ title, first, second }) => ({
      title,
      subtitle: [first, second].filter(Boolean).join(", "),
    }),
  },
});
