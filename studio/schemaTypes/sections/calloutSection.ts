import { defineField, defineType } from "sanity";
import { CommentIcon } from "@sanity/icons/Comment";

export const calloutSection = defineType({
  name: "calloutSection",
  type: "object",
  icon: CommentIcon,
  description: "A box with a short message and a button, shared between pages.",
  fields: [
    defineField({
      name: "callout",
      type: "reference",
      to: [{ type: "callout" }],
      description:
        "Pick an existing callout, or create one if this page needs different words. Editing a callout changes it on every page that shows it.",
      validation: (rule) => rule.required(),
    }),
  ],
  preview: {
    select: { title: "callout.heading" },
    prepare: ({ title }) => ({ title, subtitle: "Callout" }),
  },
});
