import { defineField, defineType } from "sanity";
import { CommentIcon } from "@sanity/icons/Comment";

// A document, not fields on the section, so one callout can be shown on many pages.
export const callout = defineType({
  name: "callout",
  type: "document",
  icon: CommentIcon,
  description: "A short message with a button. Changing it here changes it on every page.",
  fields: [
    defineField({
      name: "heading",
      type: "string",
      description: 'A short question or invitation, e.g. "Want to learn more?"',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "description",
      type: "string",
      description: "Optional. One sentence under the heading.",
    }),
    defineField({ name: "button", type: "button", validation: (rule) => rule.required() }),
  ],
  preview: { select: { title: "heading", subtitle: "description" } },
});
