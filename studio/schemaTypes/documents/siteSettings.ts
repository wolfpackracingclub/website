import { defineArrayMember, defineField, defineType } from "sanity";
import { CogIcon } from "@sanity/icons/Cog";
import { requireAltText } from "../objects/photo";

export const siteSettings = defineType({
  name: "siteSettings",
  title: "Site settings",
  type: "document",
  icon: CogIcon,
  groups: [{ name: "header", default: true }],
  fields: [
    defineField({
      name: "logo",
      type: "photo",
      group: "header",
      validation: (rule) => rule.required().custom(requireAltText),
    }),
    defineField({
      name: "header",
      type: "object",
      group: "header",
      options: { collapsible: false },
      fields: [
        defineField({
          name: "navLinks",
          title: "Navigation links",
          description: "Shown in this order. Drag to reorder.",
          type: "array",
          of: [defineArrayMember({ type: "link" })],
          validation: (rule) => rule.max(7),
        }),
        defineField({
          name: "cta",
          title: "Call-to-action button",
          description: "Optional. Shown on the right of the header.",
          type: "button",
        }),
      ],
    }),
  ],
  preview: { prepare: () => ({ title: "Site settings" }) },
});
