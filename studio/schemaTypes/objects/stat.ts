import { defineField, defineType } from "sanity";
import { NumberIcon } from "@sanity/icons/Number";

export const stat = defineType({
  name: "stat",
  type: "object",
  icon: NumberIcon,
  fields: [
    defineField({
      name: "value",
      type: "string",
      description: 'The large text, e.g. "2016", "60+" or "~5".',
      validation: (rule) => [
        rule.required(),
        rule.max(6).warning("Keep this to 6 characters, so it fits on phones."),
      ],
    }),
    defineField({
      name: "label",
      type: "string",
      description:
        'A few short words under it, e.g. "Races a year". Long words don\'t fit on phones.',
      validation: (rule) => [
        rule.required(),
        rule.max(24).warning("Keep this under 24 letters, so it fits on phones."),
      ],
    }),
  ],
  preview: { select: { title: "value", subtitle: "label" } },
});
