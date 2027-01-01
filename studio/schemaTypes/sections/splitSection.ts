import { defineArrayMember, defineField, defineType } from "sanity";
import { SplitVerticalIcon } from "@sanity/icons/SplitVertical";
import { requireAltText } from "@/schemaTypes/objects/photo";

export const splitSection = defineType({
  name: "splitSection",
  type: "object",
  icon: SplitVerticalIcon,
  description: "Two items side by side, such as text and a photo.",
  fields: [
    defineField({
      name: "items",
      type: "array",
      description:
        "Exactly two. The first is on the left; drag to swap them. On phones they stack, and if only one is a photo it goes on top.",
      of: [
        defineArrayMember({ type: "textBlock" }),
        defineArrayMember({
          type: "photo",
          validation: (rule) => rule.assetRequired().custom(requireAltText),
        }),
      ],
      validation: (rule) => rule.required().length(2).error("Add exactly two items."),
    }),
  ],
  preview: {
    select: {
      firstHeading: "items.0.heading",
      secondHeading: "items.1.heading",
      first: "items.0",
      second: "items.1",
    },
    prepare: ({ firstHeading, secondHeading, first, second }) => ({
      title: firstHeading ?? secondHeading,
      subtitle: "Split section",
      media: [first, second].find((item) => item?.asset),
    }),
  },
});
