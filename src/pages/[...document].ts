import { experience, projects } from "../projects";
import { profile } from "../profile";
import type { APIRoute } from "astro";

export function getStaticPaths() {
  const home = new URL("/", import.meta.env.SITE).href;
  const body =
    [
      `# ${profile.name}`,
      `${profile.role} · ${profile.location}`,
      `[Resume](${home}vishal-cv.pdf) · ${profile.email} · [GitHub](${profile.github}) · [LinkedIn](${profile.linkedin})`,
      `${profile.introduction} [awesomeapps.org](https://awesomeapps.org), a directory of free software.`,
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
        home +
        "</loc></url></urlset>",
    ),
  ];
}
export const GET: APIRoute = ({ props }) => new Response(props.body);
