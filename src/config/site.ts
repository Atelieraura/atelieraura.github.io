/**
 * Single source of truth for site identity, links and page metadata.
 * Imported by the client, the prerenderer and the structured data builder.
 */
export const SITE = {
  name: "Atelier Aura",
  url: "https://atelieraura.github.io",
  tagline: "Motion graphics and video studio",
  year: 2026,
  socialHandle: "@atelierauralab",
  links: {
    linkedin: "https://www.linkedin.com/company/atelieraura/",
    instagram: "https://www.instagram.com/atelierauralab",
    x: "https://x.com/atelierauralab",
    github: "https://github.com/Atelieraura",
    phosphene: "https://hassanireza.github.io/phosphene/",
    portfolio: "https://hassanireza.github.io/portfolio",
    gambit: "https://theorygambit.github.io/",
  },
} as const;

export const PAGE = {
  title: "Atelier Aura | Motion Graphics and Video Studio",
  description:
    "Atelier Aura is a motion graphics and video studio. We design, animate and code brand films, explainers, logo animation and interactive web experiences.",
} as const;
