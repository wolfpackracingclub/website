import { defineField, defineType } from "sanity";
import { BlockElementIcon } from "@sanity/icons/BlockElement";

export const textCard = defineType({
  name: "textCard",
  type: "object",
  icon: BlockElementIcon,
  fields: [
    defineField({
      name: "title",
      type: "string",
      description: "A few words. Shown in capitals.",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "description",
      type: "text",
      rows: 3,
      validation: (rule) => rule.required(),
    }),
  ],
  preview: { select: { title: "title", subtitle: "description" } },
});
