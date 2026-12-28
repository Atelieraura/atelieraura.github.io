import type { IconName } from "../components/icons";

/** All marketing copy lives here so it can be edited without touching layout code. */

export const HERO = {
  eyebrow: "Motion graphics and video studio",
  lines: ["Brands,", "set in"],
  accent: "motion.",
  lede: "Atelier Aura designs, directs and animates brand films, explainers and interactive experiences, then builds them in code so every frame is exact.",
  primary: "Watch the reel",
  secondary: "Browse the portfolio",
} as const;

export const MARQUEE: readonly string[] = [
  "Motion graphics",
  "Brand films",
  "Explainer videos",
  "Logo animation",
  "Title sequences",
  "Social video",
  "Interactive web",
  "Creative coding",
];

export const MANIFESTO =
  "Pages are read. Videos are watched. The work people remember is felt. We treat motion as a language: timing is grammar, easing is tone, and every single frame has a reason to exist.";

export interface Study {
  readonly id: "flow" | "orbit" | "needle" | "echo";
  readonly index: string;
  readonly title: string;
  readonly technique: string;
  readonly body: string;
  readonly hint: string;
}

export const STUDIES: readonly Study[] = [
  {
    id: "flow",
    index: "01",
    title: "Flow field",
    technique: "Vector noise, 2D canvas",
    body: "Hundreds of particles ride an invisible current. Move through it and the current bends around you.",
    hint: "Move your pointer",
  },
  {
    id: "orbit",
    index: "02",
    title: "Orbit",
    technique: "Parametric ellipses",
    body: "Nine rings, nine speeds, one quiet system. A study in rhythm, spacing and the pull of a single focal point.",
    hint: "Tilt the system",
  },
  {
    id: "needle",
    index: "03",
    title: "Needle grid",
    technique: "Phase offset waves",
    body: "A field of small marks that listen. Direction, length and heat respond to distance, travelling as a wave.",
    hint: "Sweep across it",
  },
  {
    id: "echo",
    index: "04",
    title: "Echo",
    technique: "Looped transforms",
    body: "Our apex, repeated until it becomes light. A seamless loop built from one shape and one rule.",
    hint: "Press to ripple",
  },
];

export interface Service {
  readonly index: string;
  readonly icon: IconName;
  readonly title: string;
  readonly summary: string;
  readonly outputs: readonly string[];
  readonly visual: "motion" | "video" | "identity" | "interactive";
}

export const SERVICES: readonly Service[] = [
  {
    index: "01",
    icon: "wave",
    title: "Motion graphics",
    summary:
      "Animated identities, explainers and product stories. Storyboarded, designed and animated frame by frame inside one consistent motion system.",
    outputs: ["Explainer and product films", "Logo and identity animation", "Title sequences and lower thirds", "Social and broadcast cut-downs"],
    visual: "motion",
  },
  {
    index: "02",
    icon: "film",
    title: "Video production and post",
    summary:
      "Direction, editing, color and sound for brand films that feel considered at every size, from a six second loop to a launch film.",
    outputs: ["Concept and scripting", "Editing and pacing", "Color and sound design", "Multi-format delivery"],
    visual: "video",
  },
  {
    index: "03",
    icon: "layers",
    title: "Identity in motion",
    summary:
      "A brand is a behavior as much as a logo. We define easing, rhythm and transitions so every asset moves like part of the same family.",
    outputs: ["Motion principles", "Animated logo suites", "Template kits for your team", "Brand guidelines"],
    visual: "identity",
  },
  {
    index: "04",
    icon: "code",
    title: "Interactive and creative coding",
    summary:
      "Websites and installations where motion responds to people. WebGL, canvas and scroll choreography, engineered for speed and accessibility.",
    outputs: ["Scroll driven storytelling", "WebGL and shader visuals", "Design systems in code", "Performance and SEO tuned builds"],
    visual: "interactive",
  },
];

export interface Step {
  readonly index: string;
  readonly title: string;
  readonly body: string;
  readonly deliverable: string;
}

export const PROCESS: readonly Step[] = [
  {
    index: "01",
    title: "Discover",
    body: "We start with your audience, your message and where the work will live. You receive a focused brief and a clear motion direction.",
    deliverable: "Brief and direction",
  },
  {
    index: "02",
    title: "Storyboard",
    body: "Scripts, boards and style frames. You see the idea, the pacing and the look before a single frame is animated.",
    deliverable: "Boards and style frames",
  },
  {
    index: "03",
    title: "Animate",
    body: "Design and motion in one pass. Rough timing first, then polish, sound and color, with review points you can count on.",
    deliverable: "Animatic to final cut",
  },
  {
    index: "04",
    title: "Deliver",
    body: "Final files in every format you need, plus source and a short handover so your team can reuse the system.",
    deliverable: "Masters, cut-downs, source",
  },
];

export interface Technique {
  readonly icon: IconName;
  readonly title: string;
  readonly body: string;
}

export const TECHNIQUES: readonly Technique[] = [
  { icon: "sparkle", title: "Custom WebGL shader", body: "The hero light is a fragment shader written for this page, with adaptive resolution." },
  { icon: "mouse", title: "Inertial scroll engine", body: "A small TypeScript class gives wheel input weight while keeping native scrollbars." },
  { icon: "code", title: "Zero animation libraries", body: "Easing, tickers, reveals and canvas systems are our own TypeScript classes, with no animation framework on top." },
  { icon: "accessibility", title: "Motion that respects people", body: "Reduced motion preferences are honored across scroll, shaders and reveals." },
  { icon: "gauge", title: "Prerendered for search", body: "Every page ships as static HTML with structured data, so crawlers and answer engines read it instantly." },
  { icon: "layers", title: "One design system", body: "Tokens drive color, type, spacing and motion across this page and the brand guide." },
];

export interface Faq {
  readonly q: string;
  readonly a: string;
}

export const FAQS: readonly Faq[] = [
  {
    q: "What does Atelier Aura make?",
    a: "We are a motion graphics and video studio. We create brand films, explainer videos, logo animation, title sequences, social video and interactive web experiences, all directed with a single motion system.",
  },
  {
    q: "Do you design websites as well as video?",
    a: "Yes. Motion and interface design share the same principles, so we also design and build animated websites with WebGL, canvas and scroll choreography, tuned for performance and search.",
  },
  {
    q: "Where can I see your work?",
    a: "Our moving image reel lives on Phosphene, and selected web design and development work lives in the Portfolio. Our flagship, Theory Gambit, is a game theory book you can play. All three are linked from this page and open in a new tab.",
  },
  {
    q: "What formats do you deliver?",
    a: "High quality masters, social and broadcast cut-downs in the aspect ratios you need, and code driven or vector animation for the web. Source files are available on request.",
  },
  {
    q: "How long does a project take?",
    a: "Most short pieces take a few weeks from brief to delivery. We agree a scoped timeline with review points before any work begins, so there are no surprises.",
  },
  {
    q: "How do we get started?",
    a: "Send us a message on LinkedIn with a few lines about the project, the audience and where it will be shown. You can also follow the studio on Instagram and X at @atelierauralab. We reply with next steps and questions.",
  },
];

export const CLOSING = {
  eyebrow: "Start a project",
  heading: "Have a story that should move?",
  body: "Tell us about it on LinkedIn. A few lines about the idea, the audience and the timeline is all we need to reply with next steps.",
  cta: "Message us on LinkedIn",
} as const;

export const SISTERS = {
  eyebrow: "Selected work",
  heading: "See it moving, then see it built.",
  body: "Three places to explore what the studio makes. Watch finished motion pieces, browse the design and development work behind them, then play our flagship.",
  items: [
    {
      key: "phosphene",
      title: "Phosphene",
      kind: "Moving image reel",
      body: "Motion graphics, title sequences and generative films. Press play and watch them at full size.",
      cta: "Watch on Phosphene",
    },
    {
      key: "portfolio",
      title: "Portfolio",
      kind: "Design and development",
      body: "Selected websites, interfaces and creative coding projects, with the thinking behind each build.",
      cta: "Open the portfolio",
    },
    {
      key: "gambit",
      title: "Theory Gambit",
      kind: "Flagship · A game theory book you can play",
      body: "118 interactive games, one for every idea in the book. Learn each theory by feeling it, seeing it and proving it, right in your browser.",
      cta: "Play Theory Gambit",
    },
  ],
} as const;
