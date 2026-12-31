import { defineField, defineType } from "sanity";
import { BellIcon } from "@sanity/icons/Bell";
import { CLUB_TIME, formatClubTime } from "../../lib/clubTime";

type Blocks = { children?: { _type: string; text?: string }[] }[];

export const banner = defineType({
  name: "banner",
  type: "object",
  icon: BellIcon,
  fields: [
    defineField({
      name: "enabled",
      title: "On",
      type: "boolean",
      description: "Turn off to hide the banner without deleting it or changing its dates.",
      initialValue: true,
    }),
    defineField({
      name: "text",
      type: "bannerText",
      description: "Select words to link them. Use the Countdown button to add a live countdown.",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "mobileText",
      type: "bannerText",
      description: "Optional. A shorter version for phones. Leave empty to use the main text.",
    }),
    defineField({
      name: "start",
      type: "datetime",
      description: "Boston time.",
      options: CLUB_TIME,
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "end",
      type: "datetime",
      description: "Boston time. The banner disappears at this moment.",
      options: CLUB_TIME,
      validation: (rule) => rule.required().min(rule.valueOfField("start")),
    }),
  ],
  preview: {
    select: { enabled: "enabled", text: "text", start: "start", end: "end" },
    prepare: ({ enabled, text, start, end }) => ({
      title: (text as Blocks | undefined)
        ?.flatMap((block) => block.children ?? [])
        .map((child) => (child._type === "countdown" ? "[countdown]" : child.text))
        .join(""),
      subtitle: `${enabled === false ? "Off · " : ""}${formatClubTime(start)} - ${formatClubTime(end)}`,
    }),
  },
});
