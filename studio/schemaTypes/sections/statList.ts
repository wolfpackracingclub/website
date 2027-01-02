import { defineArrayMember, defineField, defineType } from "sanity";
import { NumberIcon } from "@sanity/icons/Number";

export const statList = defineType({
  name: "statList",
  type: "object",
  icon: NumberIcon,
  description: "Two or three key numbers in a row.",
  fields: [
    defineField({
      name: "stats",
      type: "array",
      description: "Two or three. Drag to reorder.",
      of: [defineArrayMember({ type: "stat" })],
      validation: (rule) => rule.required().min(2).max(3),
    }),
  ],
  preview: {
    select: { first: "stats.0.value", second: "stats.1.value", third: "stats.2.value" },
    prepare: ({ first, second, third }) => ({
      title: [first, second, third].filter(Boolean).join(", "),
      subtitle: "Stat list",
    }),
  },
});
