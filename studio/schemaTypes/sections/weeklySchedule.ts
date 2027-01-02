import { defineArrayMember, defineField, defineType } from "sanity";
import { ClockIcon } from "@sanity/icons/Clock";

export const weeklySchedule = defineType({
  name: "weeklySchedule",
  type: "object",
  icon: ClockIcon,
  description: "The week's practices, with a button for each part of the year.",
  fields: [
    defineField({ name: "heading", type: "string", validation: (rule) => rule.required() }),
    defineField({
      name: "periods",
      title: "Training periods",
      type: "array",
      description:
        "Two or three. The first one shows when the page opens, so drag the current one to the top. To change practice times, open Training Period in the sidebar.",
      of: [defineArrayMember({ type: "reference", to: [{ type: "trainingPeriod" }] })],
      validation: (rule) => rule.required().min(2).max(3).unique(),
    }),
  ],
  preview: {
    select: { title: "heading" },
    prepare: ({ title }) => ({ title, subtitle: "Weekly schedule" }),
  },
});
