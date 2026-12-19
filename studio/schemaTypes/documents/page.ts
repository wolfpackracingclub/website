import { defineField, defineType } from "sanity";
import { DocumentIcon } from "@sanity/icons/Document";

// Minimal for now: only what links need to point at. Sections and SEO come later.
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
        'Must match the old site\'s URL, e.g. "leadership". Use "home" for the home page.',
      options: { source: "title" },
      validation: (rule) => rule.required(),
    }),
  ],
  preview: { select: { title: "title", subtitle: "slug.current" } },
});
