import { defineField, defineType, type ValidationContext } from "sanity";
import { LinkIcon } from "@sanity/icons/Link";
import { isSwitchedOff } from "@/lib/switchedOff";

type LinkType = "internal" | "external";

// The `page` field shows for internal links and `url` for external ones.
const hiddenUnless =
  (linkType: LinkType) =>
  ({ parent }: { parent?: { linkType?: string } }) =>
    parent?.linkType !== linkType;

// Required, but only when it's the field in use.
const requiredWhen =
  (linkType: LinkType, message: string) => (value: unknown, context: ValidationContext) =>
    (context.parent as { linkType?: string } | undefined)?.linkType !== linkType ||
    !!value ||
    isSwitchedOff(context) ||
    message;

// Where a link goes. `textLink` uses these alone; its label is the linked words.
export const linkTargetFields = [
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
    hidden: hiddenUnless("internal"),
    validation: (rule) => rule.custom(requiredWhen("internal", "Choose a page")),
  }),
  defineField({
    name: "url",
    title: "URL",
    type: "url",
    hidden: hiddenUnless("external"),
    validation: (rule) =>
      rule
        .uri({ scheme: ["http", "https", "mailto"] })
        .custom(requiredWhen("external", "Enter a URL")),
  }),
];

// Shared with `button`, which adds a `variant`.
export const linkFields = [
  defineField({ name: "label", type: "string", validation: (rule) => rule.required() }),
  ...linkTargetFields,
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
