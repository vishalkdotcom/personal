import { experience, projects } from "../projects";
import { CONTACT_EMAIL } from "../contact/content";
import type { APIRoute } from "astro";

export function getStaticPaths() {
  const root = "https://vishalk.com";
  const body =
    [
      "# Vishal Kumar",
      "Senior product engineer · Punjab, India",
      "[Resume](" +
        root +
        "/vishal-cv.pdf) · " +
        CONTACT_EMAIL +
        " · [GitHub](https://github.com/vishalkdotcom) · [LinkedIn](https://www.linkedin.com/in/vishalkdotcom)",
      "I’ve spent over 12 years building software, from workplace surveys to tools for data scientists. These days I design, build and run [awesomeapps.org](https://awesomeapps.org), a directory of free software.",
      "## My projects",
      projects.map((p) => "- [" + p.name + "](" + p.url + ") — " + p.summary).join("\n"),
      "## Experience",
      ...experience.map(
        (job) => "### " + job.name + " · " + job.dates + "\n\n" + job.role + "\n\n" + job.summary,
      ),
    ].join("\n\n") + "\n";
  const entry = (document: string, body: string) => ({ params: { document }, props: { body } });
  return [
    entry("index.md", body),
    entry("llms.txt", body),
    entry(
      "sitemap.xml",
      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>' +
        root +
        "/</loc></url></urlset>",
    ),
  ];
}
export const GET: APIRoute = ({ props }) => new Response(props.body);
