import { defineField, defineType } from "sanity";
import { LaunchIcon } from "@sanity/icons/Launch";
import { linkFields } from "./link";

export const button = defineType({
  name: "button",
  type: "object",
  icon: LaunchIcon,
  fields: [
    ...linkFields,
    defineField({
      name: "variant",
      type: "string",
      options: {
        list: [
          { title: "Primary", value: "primary" },
          { title: "Secondary", value: "secondary" },
        ],
        layout: "radio",
      },
      initialValue: "primary",
      validation: (rule) => rule.required(),
    }),
  ],
  preview: {
    select: { title: "label", variant: "variant" },
    prepare: ({ title, variant }) => ({ title, subtitle: variant }),
  },
});
