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
      "I guide AI coding agents through most of the build and choose every app that goes in the directory. I also develop research tools and test how reliably AI can answer questions about software.",
  },
  {
    id: "labor-solutions",
    name: "Labor Solutions",
    role: "Senior Frontend Developer",
    dates: "2024–2026",
    summary:
      "I built survey reports and a multilingual question library in Next.js and Django. During the migration from Create React App, I upgraded to Next.js 16 and cut local build time from 84.5 to 40.6 seconds.",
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
