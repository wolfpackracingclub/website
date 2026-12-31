import { defineField, defineType } from "sanity";
import { BellIcon } from "@sanity/icons/Bell";
import {
  countdownsFinishAtEnd,
  countdownsFinishInTime,
  endsAfterStart,
  mainTextFitsPhone,
  mobileTextFitsPhone,
  notBlank,
  oneCountdown,
  type BannerText,
} from "@/lib/bannerRules";
import { CLUB_TIME, formatClubTime } from "@/lib/clubTime";
import { isSwitchedOff } from "@/lib/switchedOff";

export const banner = defineType({
  name: "banner",
  type: "object",
  icon: BellIcon,
  fields: [
    defineField({
      name: "enabled",
      title: "On",
      type: "boolean",
      description:
        "Turn off to hide the banner without deleting it or changing its dates. An unfinished banner can only be published while it is off.",
      initialValue: true,
    }),
    defineField({
      name: "text",
      type: "bannerText",
      description: "Select words to link them. Use the Countdown button to add a live countdown.",
      validation: (rule, context) =>
        isSwitchedOff(context)
          ? rule.skip()
          : [
              rule.required().custom(notBlank),
              rule.custom(oneCountdown).warning(),
              rule.custom(mainTextFitsPhone).warning(),
            ],
    }),
    defineField({
      name: "mobileText",
      type: "bannerText",
      description: "Optional. A shorter version for phones. Leave empty to use the main text.",
      validation: (rule, context) =>
        isSwitchedOff(context)
          ? rule.skip()
          : [rule.custom(oneCountdown).warning(), rule.custom(mobileTextFitsPhone).warning()],
    }),
    defineField({
      name: "start",
      type: "datetime",
      description: "Boston time.",
      options: CLUB_TIME,
      validation: (rule, context) => (isSwitchedOff(context) ? rule.skip() : rule.required()),
    }),
    defineField({
      name: "end",
      type: "datetime",
      description: "Boston time. The banner disappears at this moment.",
      options: CLUB_TIME,
      validation: (rule, context) =>
        isSwitchedOff(context)
          ? rule.skip()
          : [
              rule.required().custom(endsAfterStart),
              rule.custom(countdownsFinishInTime),
              rule.custom(countdownsFinishAtEnd).warning(),
            ],
    }),
  ],
  preview: {
    select: { enabled: "enabled", text: "text", start: "start", end: "end" },
    prepare: ({ enabled, text, start, end }) => ({
      title: (text as BannerText | undefined)
        ?.flatMap((block) => block.children ?? [])
        .map((child) => (child._type === "countdown" ? "[countdown]" : child.text))
        .join(""),
      subtitle: `${enabled === false ? "Off · " : Date.parse(end) <= Date.now() ? "Ended · " : ""}${formatClubTime(start)} - ${formatClubTime(end)}`,
    }),
  },
});
