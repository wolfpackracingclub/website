import {
  defineArrayMember,
  defineField,
  defineType,
  type CustomValidator,
  type ImageValue,
} from "sanity";
import { CogIcon } from "@sanity/icons/Cog";
import { everyBannerShows } from "@/lib/bannerRules";
import { requireAltText } from "@/schemaTypes/objects/photo";

const MIN_ICON_SIZE = 512;

// Browsers and phones show the favicon as a square, from 16 px up to 512 px.
const requireSquareIcon: CustomValidator<ImageValue | undefined> = async (value, context) => {
  const assetId = value?.asset?._ref;
  if (!assetId) return true;
  const size = await context
    .getClient({ apiVersion: "2026-12-01" })
    .fetch<{ width: number; height: number } | null>(
      `*[_id == $assetId][0].metadata.dimensions{ width, height }`,
      { assetId },
    );
  if (!size) return true;
  if (size.width !== size.height)
    return `The icon must be square (this one is ${size.width} × ${size.height}).`;
  if (size.width < MIN_ICON_SIZE)
    return `The icon must be at least ${MIN_ICON_SIZE} × ${MIN_ICON_SIZE} px (this one is ${size.width}).`;
  return true;
};

export const siteSettings = defineType({
  name: "siteSettings",
  title: "Site settings",
  type: "document",
  icon: CogIcon,
  groups: [{ name: "header", default: true }, { name: "banners" }, { name: "footer" }],
  fields: [
    defineField({
      name: "logo",
      type: "photo",
      group: "header",
      description:
        "Shown small (30 × 30 px) at the top left of every page. Use a square image; anything else is cropped to its middle.",
      validation: (rule) => rule.required().custom(requireAltText),
    }),
    defineField({
      name: "logoText",
      type: "string",
      group: "header",
      description: "The club name shown next to the logo.",
      validation: (rule) => rule.required().max(20),
    }),
    defineField({
      name: "favicon",
      type: "photo",
      group: "header",
      description:
        "The small icon in browser tabs, bookmarks and phone home screens. A square image at least 512 × 512 px, ideally with a transparent background.",
      validation: (rule) => rule.required().custom(requireAltText).custom(requireSquareIcon),
    }),
    defineField({
      name: "header",
      type: "object",
      group: "header",
      options: { collapsible: false },
      fields: [
        defineField({
          name: "navLinks",
          title: "Navigation links",
          description: "Shown in this order. Drag to reorder. Up to 5, so they fit on tablets.",
          type: "array",
          of: [defineArrayMember({ type: "link" })],
          validation: (rule) => rule.max(5),
        }),
        defineField({
          name: "cta",
          title: "Call-to-action button",
          description: "Optional. Shown on the right of the header.",
          type: "button",
        }),
      ],
    }),
    defineField({
      name: "banners",
      type: "array",
      group: "banners",
      description:
        "Announcements across the top of every page. Only one shows at a time: if several are active, the highest in this list wins. Drag to reorder.",
      of: [defineArrayMember({ type: "banner" })],
      validation: (rule) => rule.custom(everyBannerShows).warning(),
    }),
    defineField({
      name: "footer",
      type: "object",
      group: "footer",
      options: { collapsible: false },
      fields: [
        defineField({
          name: "logo",
          type: "photo",
          description:
            "Optional. A white or light logo with a transparent background, because the footer is navy. At least 400px wide. Without one, the club name is shown.",
        }),
        defineField({
          name: "linkGroups",
          type: "array",
          description: "Up to three columns of links. Drag to reorder.",
          of: [defineArrayMember({ type: "linkGroup" })],
          validation: (rule) => rule.max(3),
        }),
        defineField({
          name: "email",
          type: "string",
          description: "Optional. The club's contact address, shown along the bottom.",
          validation: (rule) => rule.email(),
        }),
      ],
    }),
  ],
  preview: { prepare: () => ({ title: "Site settings" }) },
});
