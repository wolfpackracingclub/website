import { callout } from "./documents/callout";
import { page } from "./documents/page";
import { siteSettings } from "./documents/siteSettings";
import { banner } from "./objects/banner";
import { bannerText } from "./objects/bannerText";
import { button } from "./objects/button";
import { countdown } from "./objects/countdown";
import { link } from "./objects/link";
import { linkGroup } from "./objects/linkGroup";
import { photo } from "./objects/photo";
import { photoCard } from "./objects/photoCard";
import { richText } from "./objects/richText";
import { seo } from "./objects/seo";
import { textBlock } from "./objects/textBlock";
import { textLink } from "./objects/textLink";
import { calloutSection } from "./sections/calloutSection";
import { cardCarousel } from "./sections/cardCarousel";
import { hero } from "./sections/hero";
import { splitSection } from "./sections/splitSection";

export const schemaTypes = [
  page,
  siteSettings,
  callout,
  link,
  linkGroup,
  button,
  seo,
  photo,
  photoCard,
  richText,
  banner,
  bannerText,
  countdown,
  textLink,
  textBlock,
  hero,
  splitSection,
  cardCarousel,
  calloutSection,
];
