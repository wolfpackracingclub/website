import { defineArrayMember, defineField, defineType } from "sanity";
import { ClockIcon } from "@sanity/icons/Clock";

// A document, not fields on the section, so other pages can show the same times.
export const trainingPeriod = defineType({
  name: "trainingPeriod",
  type: "document",
  icon: ClockIcon,
  description: "A part of the year with its own weekly practices, such as Winter or Water.",
  fields: [
    defineField({
      name: "name",
      type: "string",
      description: 'One word, shown on a button, e.g. "Winter" or "Water".',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "description",
      type: "text",
      rows: 3,
      description: "One or two sentences. Start with the months, e.g. “November to April.”",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "sessions",
      type: "array",
      description:
        "Every practice in a normal week. The website puts the days in order; drag to reorder practices on the same day.",
      of: [defineArrayMember({ type: "trainingSession" })],
      validation: (rule) => rule.required().min(1),
    }),
  ],
  preview: { select: { title: "name", subtitle: "description" } },
});
