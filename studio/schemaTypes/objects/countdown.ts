import { defineField, defineType } from "sanity";
import { ClockIcon } from "@sanity/icons/Clock";
import { CLUB_TIME, formatClubTime } from "@/lib/clubTime";
import { isSwitchedOff } from "@/lib/switchedOff";

// Sits inside banner text like a word and shows the time left, e.g. "12d 04h 33m 09s".
export const countdown = defineType({
  name: "countdown",
  type: "object",
  icon: ClockIcon,
  fields: [
    defineField({
      name: "date",
      title: "Counts down to",
      type: "datetime",
      description: "Stays at zero afterwards, so end the banner at this time too.",
      options: CLUB_TIME,
      validation: (rule, context) => (isSwitchedOff(context) ? rule.skip() : rule.required()),
    }),
  ],
  preview: {
    select: { date: "date" },
    prepare: ({ date }) => ({ title: `Countdown to ${formatClubTime(date)}` }),
  },
});
