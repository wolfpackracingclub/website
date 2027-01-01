import { defineField, defineType } from "sanity";
import { CalendarIcon } from "@sanity/icons/Calendar";

export const seasonCarousel = defineType({
  name: "seasonCarousel",
  type: "object",
  icon: CalendarIcon,
  description:
    "Every season with its photo, newest first. To add or change one, open Season in the sidebar.",
  fields: [defineField({ name: "heading", type: "string", validation: (rule) => rule.required() })],
  preview: {
    select: { title: "heading" },
    prepare: ({ title }) => ({ title, subtitle: "Season carousel" }),
  },
});
