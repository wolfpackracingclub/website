import { defineArrayMember, defineField, defineType } from "sanity";
import { PinIcon } from "@sanity/icons/Pin";

export const raceList = defineType({
  name: "raceList",
  type: "object",
  icon: PinIcon,
  description: "Races with their dates and locations, one per line.",
  fields: [
    defineField({ name: "heading", type: "string", validation: (rule) => rule.required() }),
    defineField({
      name: "description",
      type: "richText",
      description: "Optional. Select words to make them bold or link them.",
    }),
    defineField({
      name: "races",
      type: "array",
      description: "Shown in this order. Drag to reorder.",
      of: [defineArrayMember({ type: "race" })],
      validation: (rule) => rule.required().min(1),
    }),
  ],
  preview: {
    select: { title: "heading" },
    prepare: ({ title }) => ({ title, subtitle: "Race list" }),
  },
});
