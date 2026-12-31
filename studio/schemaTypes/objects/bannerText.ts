import { defineArrayMember, defineType } from "sanity";

// One line of plain text that can hold links and countdowns.
export const bannerText = defineType({
  name: "bannerText",
  type: "array",
  of: [
    defineArrayMember({
      type: "block",
      options: { oneLine: true },
      styles: [{ title: "Normal", value: "normal" }],
      lists: [],
      marks: { decorators: [], annotations: [{ type: "textLink" }] },
      of: [{ type: "countdown" }],
    }),
  ],
});
