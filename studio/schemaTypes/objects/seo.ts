import { defineField, defineType } from "sanity";
import { SearchIcon } from "@sanity/icons/Search";

// Keep in step with siteName in app/src/layouts/Layout.astro.
const SITE_NAME = "Wolfpack Racing Club";

export const seo = defineType({
  name: "seo",
  title: "SEO",
  type: "object",
  icon: SearchIcon,
  fields: [
    defineField({
      name: "title",
      type: "string",
      description:
        'Optional. Shown in Google and the browser tab instead of the page title. Put the words people search for first, e.g. "Dragon Boat Training in Boston". " | Wolfpack Racing Club" is added at the end unless the title already has it.',
      validation: (rule) =>
        rule
          .custom((title) => {
            if (!title) return true;
            const full = title.includes(SITE_NAME) ? title : `${title} | ${SITE_NAME}`;
            return (
              full.length <= 60 ||
              "Google may cut off titles over 60 characters (with the club name)."
            );
          })
          .warning(),
    }),
    defineField({
      name: "description",
      type: "text",
      rows: 3,
      description:
        "The summary shown under the link in Google. About 150 characters. Say what the page offers and include Boston and dragon boat where it reads naturally.",
      validation: (rule) => [
        rule.required(),
        rule.max(160).warning("Google may cut off descriptions over 160 characters."),
      ],
    }),
  ],
});
