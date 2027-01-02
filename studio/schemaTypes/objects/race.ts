import { defineField, defineType } from "sanity";
import { PinIcon } from "@sanity/icons/Pin";

export const race = defineType({
  name: "race",
  type: "object",
  icon: PinIcon,
  fields: [
    defineField({ name: "name", type: "string", validation: (rule) => rule.required() }),
    defineField({
      name: "date",
      type: "string",
      description: 'Shown as you type it, e.g. "June 12–13, 2027" or "2027 date TBA".',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "location",
      type: "string",
      description: 'City and state, e.g. "Boston, MA".',
      validation: (rule) => rule.required(),
    }),
  ],
  preview: {
    select: { title: "name", date: "date", location: "location" },
    prepare: ({ title, date, location }) => ({
      title,
      subtitle: [date, location].filter(Boolean).join(" · "),
    }),
  },
});
