import { defineField, defineType } from "sanity";
import { LinkIcon } from "@sanity/icons/Link";

// Shared with `button`, which adds a `variant`.
export const linkFields = [
  defineField({ name: "label", type: "string", validation: (rule) => rule.required() }),
  defineField({
    name: "linkType",
    type: "string",
    options: {
      list: [
        { title: "Page on this site", value: "internal" },
        { title: "External URL", value: "external" },
      ],
      layout: "radio",
    },
    initialValue: "internal",
    validation: (rule) => rule.required(),
  }),
  defineField({
    name: "page",
    type: "reference",
    to: [{ type: "page" }],
    hidden: ({ parent }) => parent?.linkType !== "internal",
    validation: (rule) =>
      rule.custom((value, { parent }) =>
        (parent as { linkType?: string })?.linkType === "internal" && !value
          ? "Choose a page"
          : true,
      ),
  }),
  defineField({
    name: "url",
    title: "URL",
    type: "url",
    hidden: ({ parent }) => parent?.linkType !== "external",
    validation: (rule) =>
      rule
        .uri({ scheme: ["http", "https", "mailto"] })
        .custom((value, { parent }) =>
          (parent as { linkType?: string })?.linkType === "external" && !value
            ? "Enter a URL"
            : true,
        ),
  }),
];

export const link = defineType({
  name: "link",
  type: "object",
  icon: LinkIcon,
  fields: linkFields,
  preview: {
    select: { title: "label", pageTitle: "page.title", url: "url" },
    prepare: ({ title, pageTitle, url }) => ({ title, subtitle: pageTitle ?? url }),
  },
});
