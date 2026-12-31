import { defineType } from "sanity";
import { LinkIcon } from "@sanity/icons/Link";
import { linkTargetFields } from "./link";

// A link on words inside rich text. The words are the label, so it has none of its own.
export const textLink = defineType({
  name: "textLink",
  title: "Link",
  type: "object",
  icon: LinkIcon,
  fields: linkTargetFields,
});
