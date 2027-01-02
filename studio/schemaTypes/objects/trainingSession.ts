import { defineField, defineType } from "sanity";
import { ClockIcon } from "@sanity/icons/Clock";

// The website always shows these in week order; WeeklySchedule.astro has the same list.
const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

export const trainingSession = defineType({
  name: "trainingSession",
  type: "object",
  icon: ClockIcon,
  fields: [
    defineField({
      name: "day",
      type: "string",
      options: { list: DAYS },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "time",
      type: "string",
      description: 'Shown as you type it, e.g. "6:00 – 8:00 PM" or "11:00 AM – 1:30 PM".',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "activity",
      type: "string",
      description: 'E.g. "Dragon boat" or "Paddle erg".',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "place",
      type: "string",
      description: 'Name and city, e.g. "Power Rowing, Brookline".',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "mapUrl",
      title: "Map link",
      type: "url",
      description: "Optional. Paste a Google Maps link, and the place becomes a link to it.",
      validation: (rule) => rule.uri({ scheme: ["https"] }),
    }),
    defineField({
      name: "note",
      type: "string",
      description: 'Optional. Anything unusual about this practice, e.g. "Every other week".',
    }),
  ],
  preview: {
    select: { day: "day", time: "time", activity: "activity", place: "place" },
    prepare: ({ day, time, activity, place }) => ({
      title: [day, time].filter(Boolean).join(", "),
      subtitle: [activity, place].filter(Boolean).join(" · "),
    }),
  },
});
