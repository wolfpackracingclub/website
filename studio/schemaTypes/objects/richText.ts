import { defineArrayMember, defineType } from "sanity";

// Paragraphs with bold words and links.
export const richText = defineType({
  name: "richText",
  type: "array",
  description: "Select words to make them bold or link them.",
  of: [
    defineArrayMember({
      type: "block",
      styles: [{ title: "Normal", value: "normal" }],
      lists: [],
      marks: {
        decorators: [{ title: "Bold", value: "strong" }],
        annotations: [{ type: "textLink" }],
      },
    }),
  ],
});
