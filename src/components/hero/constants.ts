import { HeroNavLink, HeroSlide } from "@/types/hero";

export const HERO_INTERVAL_MS = 3400;

export const HERO_SLIDES: HeroSlide[] = [
  { word: "see", domain: "Computer vision", project: "Waste Classification App" },
  { word: "listen", domain: "Speech recognition", project: "AI Assistant" },
  { word: "advise", domain: "Neural networks", project: "Guidance Counselor AI" },
  { word: "stream", domain: "Real-time video", project: "QueueView" },
];

export const HERO_NAV_LINKS: HeroNavLink[] = [
  { label: "About", href: "/about/" },
  { label: "Projects", href: "/projects/" },
  { label: "Contact", href: "/contact/" },
];