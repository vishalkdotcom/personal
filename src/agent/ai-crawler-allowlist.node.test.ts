import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { AI_CRAWLER_UA_TOKENS } from "./ai-crawler-allowlist";

const robots = readFileSync("public/robots.txt", "utf8").replace(/\r\n/g, "\n");
it.each(AI_CRAWLER_UA_TOKENS)("allows %s to index public pages", (bot) => {
  const group = robots
    .split(/(?=^user-agent:)/im)
    .find((part) => part.startsWith("User-agent: " + bot + "\n"));
  expect(group).toMatch(/^Allow: \/$/m);
  expect(group).not.toMatch(/^Disallow: \/$/m);
});

it("points crawlers to the canonical sitemap", () => {
  expect(robots).toContain("Sitemap: https://vishalk.com/sitemap.xml");
});
