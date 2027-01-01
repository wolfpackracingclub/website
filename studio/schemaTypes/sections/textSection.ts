import { defineType } from "sanity";
import { TextIcon } from "@sanity/icons/Text";
import { textBlockFields } from "@/schemaTypes/objects/textBlock";

export const textSection = defineType({
  name: "textSection",
  type: "object",
  icon: TextIcon,
  description: "Text on its own across the page. To put a photo beside it, use a split section.",
  fields: textBlockFields,
  preview: {
    select: { title: "heading" },
    prepare: ({ title }) => ({ title, subtitle: "Text section" }),
  },
});
