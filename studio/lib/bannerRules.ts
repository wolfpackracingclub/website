import type { CustomValidator } from "sanity";
import { formatClubTime } from "./clubTime";

// Errors stop all of Site settings from publishing, so only clear mistakes are errors.
// The rest are warnings.

type Child = { _type: string; text?: string; date?: string };
export type BannerText = { children?: Child[] }[];
export type Banner = {
  _key: string;
  enabled?: boolean;
  text?: BannerText;
  mobileText?: BannerText;
  start?: string;
  end?: string;
};
type TextRule = CustomValidator<BannerText | undefined>;
type DateRule = CustomValidator<string | undefined>;

// About what fits on one line of a 360px wide phone. A countdown is as wide as 23 letters.
const PHONE_LINE = 44;
const COUNTDOWN_LENGTH = 23;

const childrenOf = (text?: BannerText) => (text ?? []).flatMap((block) => block.children ?? []);
const isCountdown = (child: Child) => child._type === "countdown";

const countdownDates = ({ text, mobileText }: Banner) =>
  [...childrenOf(text), ...childrenOf(mobileText)].flatMap(({ date }) => date ?? []);

export const notBlank: TextRule = (text) =>
  !text || // `required` covers this
  childrenOf(text).some((child) => isCountdown(child) || child.text?.trim()) ||
  "Add some text.";

export const oneCountdown: TextRule = (text) =>
  childrenOf(text).filter(isCountdown).length <= 1 || "This has more than one countdown.";

const fitsPhone = (text?: BannerText) =>
  childrenOf(text).reduce(
    (length, child) => length + (isCountdown(child) ? COUNTDOWN_LENGTH : (child.text?.length ?? 0)),
    0,
  ) <= PHONE_LINE;

// Phones show the main text only when there is no mobile text.
export const mainTextFitsPhone: TextRule = (text, { parent }) =>
  !!(parent as Banner).mobileText?.length ||
  fitsPhone(text) ||
  "Takes more than one line on phones. Shorten it or add a mobile text.";

export const mobileTextFitsPhone: TextRule = (text) =>
  fitsPhone(text) || "Takes more than one line on phones.";

export const endsAfterStart: DateRule = (end, { parent }) => {
  const { start } = parent as Banner;
  if (!start || !end) return true;
  return Date.parse(end) > Date.parse(start) || "The end must be after the start.";
};

export const countdownsFinishInTime: DateRule = (end, { parent }) => {
  const banner = parent as Banner;
  for (const date of countdownDates(banner)) {
    if (end && Date.parse(date) > Date.parse(end))
      return `The banner ends before its countdown finishes (${formatClubTime(date)}).`;
    if (banner.start && Date.parse(date) <= Date.parse(banner.start))
      return `The countdown finishes (${formatClubTime(date)}) before the banner starts.`;
  }
  return true;
};

export const countdownsFinishAtEnd: DateRule = (end, { parent }) => {
  const banner = parent as Banner;
  const early = countdownDates(banner).find(
    (date) =>
      end &&
      Date.parse(date) < Date.parse(end) &&
      !(banner.start && Date.parse(date) <= Date.parse(banner.start)),
  );
  return (
    !early ||
    `The countdown finishes first (${formatClubTime(early)}), so it stays at zero until the banner ends.`
  );
};

// The highest active banner shows, so one can be covered completely by those above it.
export const everyBannerShows: CustomValidator<Banner[] | undefined> = (banners) => {
  const above: { start: number; end: number }[] = [];
  const hidden: string[] = [];

  for (const { _key, enabled, start, end } of banners ?? []) {
    if (enabled === false || !start || !end) continue;
    const time = { start: Date.parse(start), end: Date.parse(end) };
    if (time.end <= time.start) continue;

    // Move past each banner above that is active at this moment, until none is.
    let free = Math.max(time.start, Date.now());
    const hasEnded = free >= time.end;
    for (const other of above.toSorted((a, b) => a.start - b.start)) {
      if (other.start <= free) free = Math.max(free, other.end);
    }
    if (!hasEnded && free >= time.end) hidden.push(_key);
    above.push(time);
  }

  return (
    !hidden.length ||
    hidden.map((_key) => ({
      message:
        "This banner never shows, because the ones above it cover its whole time. Drag it higher or change the dates.",
      path: [{ _key }],
    }))
  );
};
