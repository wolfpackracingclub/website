import { defineArrayMember, defineField, defineType } from "sanity";
import { DocumentIcon } from "@sanity/icons/Document";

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
    defineField({
      name: "headerPhoto",
      type: "photo",
      description:
        "Optional. A wide photo, ideally 2000px across, shown behind the page title under a navy tint. Without one, the background is plain navy.",
      // A hero has its own photo and replaces the page title.
      hidden: ({ document }) =>
        (document?.sections as { _type: string }[] | undefined)?.[0]?._type === "hero",
    }),
    defineField({
      name: "intro",
      type: "richText",
      description:
        "Optional. A sentence or two about the page, shown right under the page title or hero. Select words to make them bold or link them.",
    }),
    defineField({
      name: "sections",
      type: "array",
      description: "The page's content, from top to bottom. Drag to reorder.",
      of: [
        defineArrayMember({ type: "hero" }),
        defineArrayMember({ type: "splitSection" }),
        defineArrayMember({ type: "textSection" }),
        defineArrayMember({ type: "statList" }),
        defineArrayMember({ type: "cardCarousel" }),
        defineArrayMember({ type: "captionedPhotos" }),
        defineArrayMember({ type: "textCards" }),
        defineArrayMember({ type: "seasonCarousel" }),
        defineArrayMember({ type: "raceList" }),
        defineArrayMember({ type: "weeklySchedule" }),
        defineArrayMember({ type: "calloutSection" }),
      ],
      validation: (rule) =>
        rule.custom((sections: { _type: string; _key: string }[] | undefined) => {
          const misplaced = sections?.slice(1).find(({ _type }) => _type === "hero");
          return misplaced
            ? {
                message: "A page can only have one hero, and it must be the first section.",
                path: [{ _key: misplaced._key }],
              }
            : true;
        }),
    }),
    defineField({ name: "seo", type: "seo", validation: (rule) => rule.required() }),
  ],
  preview: { select: { title: "title", subtitle: "slug.current" } },
});
