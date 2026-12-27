import { defineField, defineType } from "sanity";
import { DocumentIcon } from "@sanity/icons/Document";

// Sections come later.
export const page = defineType({
  name: "page",
  type: "document",
  icon: DocumentIcon,
  fields: [
    defineField({ name: "title", type: "string", validation: (rule) => rule.required() }),
    defineField({
      name: "slug",
      type: "slug",
      description:
        'The page\'s web address, e.g. "practices" → /practices/. Use "home" for the home page. After the page is live, changing this needs a redirect, so ask a developer first.',
      options: { source: "title" },
      validation: (rule) => rule.required(),
    }),
    defineField({ name: "seo", type: "seo", validation: (rule) => rule.required() }),
  ],
  preview: { select: { title: "title", subtitle: "slug.current" } },
});
