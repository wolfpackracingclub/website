import { defineArrayMember, defineField, defineType } from "sanity";
import { BlockElementIcon } from "@sanity/icons/BlockElement";
import { requireAltText } from "@/schemaTypes/objects/photo";

export const hero = defineType({
  name: "hero",
  type: "object",
  icon: BlockElementIcon,
  description: "A large photo with the page's main heading. Pages without one show their title.",
  fields: [
    defineField({
      name: "eyebrow",
      type: "string",
      description: 'Optional. The small label below the heading, e.g. "Boston dragon boat team".',
    }),
    defineField({ name: "heading", type: "string", validation: (rule) => rule.required() }),
    defineField({
      name: "photo",
      type: "photo",
      description:
        "A wide photo, ideally 2000px across. It sits behind the text under a dark navy tint. Set the hotspot on the part that should stay in view.",
      validation: (rule) => rule.required().custom(requireAltText),
    }),
    defineField({
      name: "buttons",
      type: "array",
      description: "Optional, up to two. Not shown on the site for now.",
      of: [defineArrayMember({ type: "button" })],
      validation: (rule) => rule.max(2),
    }),
    defineField({
      name: "text",
      type: "text",
      rows: 4,
      description: "Optional. A short introduction shown along the bottom of the photo.",
    }),
  ],
  preview: {
    select: { title: "heading", media: "photo" },
    prepare: ({ title, media }) => ({ title, subtitle: "Hero", media }),
  },
});
