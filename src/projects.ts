export const projects = [
  {
    id: "awesomeapps",
    name: "awesomeapps.org",
    url: "https://awesomeapps.org",
    paper: "#ff6337",
    ink: "#251c27",
    summary: "Browse my picks for genuinely free software.",
  },
  {
    id: "snap2paper",
    name: "Snap2Paper",
    url: "https://mcq.vishalk.com/",
    paper: "#ffcf20",
    ink: "#191919",
    summary: "Turn a photo of a question sheet into a practice test.",
  },
  {
    id: "pdfgrid",
    name: "PDFGrid",
    url: "https://pdfgrid.vishalk.com/",
    paper: "#ffabd3",
    ink: "#201626",
    summary: "Fit several PDF pages on one sheet before you print.",
  },
  {
    id: "promptsurvey",
    name: "PromptSurvey",
    url: "https://qgenai.vercel.app/",
    paper: "#64e1bf",
    ink: "#093f3e",
    summary: "Draft a survey with AI, then rewrite one question at a time.",
  },
] as const;

export const experience = [
  {
    id: "independent",
    name: "awesomeapps.org",
    role: "Independent product engineer",
    dates: "2026–present",
    summary:
      "I own the product architecture and publishing workflow. I direct AI-assisted implementation with independent code reviews, automated quality checks and human editorial review.",
  },
  {
    id: "labor-solutions",
    name: "Labor Solutions",
    role: "Senior Frontend Developer",
    dates: "2024–2026",
    summary:
      "I built survey reports and a multilingual question library in Next.js and Django. I also created shared React components and frontend standards that helped the team adopt AI-assisted development.",
  },
  {
    id: "advance-auto-parts",
    name: "Advance Auto Parts",
    role: "Frontend Engineer via Kaamwork",
    dates: "2019–2024",
    summary:
      "I built a dashboard where data scientists could deploy models without filing an engineering ticket, and a sales reporting tool that compared forecasts with actual store sales.",
  },
] as const;

export const caseStudy = {
  id: "awesomeapps-case-study",
  project: "AwesomeApps",
  title: "Building trust into software discovery",
  intro:
    "I own the architecture, design and publishing workflow for awesomeapps.org. The challenge is helping people discover free software without confusing promising new projects with reviewed recommendations.",
  decisions: [
    {
      title: "Static-first architecture",
      description:
        "I chose Astro, TypeScript and Cloudflare Workers, with static pages, responsive images and browser-side search that loads on demand. Search stays local for ordinary catalog queries.",
    },
    {
      title: "Discovery and curation",
      description:
        "I separated unreviewed Radar discoveries from the curated catalog, and built a schema-validated content model for Awesome Weekly across web, email and RSS.",
    },
    {
      title: "Quality with AI",
      description:
        "I direct AI coding agents through implementation and use independent code reviews, automated tests, cross-browser Playwright and accessibility checks before changes ship.",
    },
  ],
  date: "19 Dec 2026",
  outcome:
    "Radar launched with 28 finds. The first Awesome Weekly documented 19 catalog additions and two removals.",
  links: [
    { name: "Explore Radar", url: "https://awesomeapps.org/radar" },
    { name: "Read issue 1", url: "https://awesomeapps.org/newsletter/1" },
  ],
} as const;
