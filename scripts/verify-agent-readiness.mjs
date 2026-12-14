#!/usr/bin/env bun
/**
 * Live checks for agent readiness. Usage:
 *   bun scripts/verify-agent-readiness.mjs https://vishalk.com
 */
import { AI_CRAWLER_UA_TOKENS } from "../src/agent/ai-crawler-allowlist.ts";

const base = (process.argv[2] ?? "https://vishalk.com").replace(/\/$/, "");

const BOTS = [...AI_CRAWLER_UA_TOKENS];

const BOT_UA = {
  GPTBot:
    "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; GPTBot/1.2; +https://openai.com/gptbot)",
  "ChatGPT-User":
    "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko); compatible; ChatGPT-User/1.0; +https://openai.com/bot",
  ClaudeBot:
    "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; ClaudeBot/1.0; +claudebot@anthropic.com)",
  PerplexityBot:
    "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; PerplexityBot/1.0; +https://perplexity.ai/perplexitybot)",
  "Google-Extended": "Mozilla/5.0 (compatible; Google-Extended)",
  DeepSeekBot: "Mozilla/5.0 (compatible; DeepSeekBot/1.0; +https://www.deepseek.com/bot)",
};

for (const bot of BOTS) {
  if (!BOT_UA[bot]) {
    throw new Error(`verify-agent-readiness: missing User-Agent for ${bot}`);
  }
}

function visibleText(html) {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

async function get(path, init = {}) {
  const response = await fetch(`${base}${path}`, { redirect: "manual", ...init });
  const body = await response.text();
  return { response, body, status: response.status };
}

const failures = [];

function check(name, ok, detail = "") {
  const mark = ok ? "PASS" : "FAIL";
  console.log(`${mark}  ${name}${detail ? ` — ${detail}` : ""}`);
  if (!ok) failures.push(name);
}

console.log(`verify-agent-readiness ${base}\n`);

const unknown = await get("/this-path-does-not-exist-agent-ready");
check("unknown path is HTTP 404", unknown.status === 404, `status ${unknown.status}`);
check(
  "404 body points at sitemap and llms.txt",
  unknown.body.includes("sitemap.xml") && unknown.body.includes("llms.txt"),
);

const home = await get("/");
const homeText = visibleText(home.body);
check("homepage HTTP 200", home.status === 200, `status ${home.status}`);
check("homepage has H1", /<h1[\s>]/i.test(home.body));
check("homepage 500+ chars without JS", homeText.length >= 500, `${homeText.length} chars`);
const json = home.body.match(/<script[^>]+type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/i);
const graph = json ? (JSON.parse(json[1])["@graph"] ?? []) : [];
const profile = graph.find((item) => item["@type"] === "ProfilePage");
const person = graph.find((item) => item["@type"] === "Person");
check(
  "homepage identifies the profile owner",
  person?.name === "Vishal Kumar" && profile?.mainEntity?.["@id"] === person["@id"],
);
check(
  "404 omits profile data",
  !unknown.body.includes("application/ld+json") && unknown.body.includes("noindex"),
);
for (const [path, type] of [
  ["/vishal.svg", "image/svg+xml"],
  ["/vishal-kumar.png", "image/png"],
]) {
  const asset = await fetch(base + path, { method: "HEAD" });
  check(
    path + " appears in HTML and resolves",
    home.body.includes(path) && asset.ok && asset.headers.get("content-type")?.startsWith(type),
  );
}
for (const slug of ["awesomeapps", "pdfgrid"]) {
  const path = "/work/tools/" + slug;
  const page = await get(path);
  check(
    path + " redirects to the shelf",
    page.status === 301 && page.response.headers.get("location")?.endsWith("/#" + slug),
  );
  const markdown = await get(path + ".md");
  check(
    path + ".md redirects to index.md",
    markdown.status === 301 && markdown.response.headers.get("location")?.endsWith("/index.md"),
  );
}

const homeMd = await get("/", { headers: { Accept: "text/markdown" } });
check(
  "homepage Accept: text/markdown is 200",
  homeMd.status === 200 &&
    (homeMd.response.headers.get("content-type") ?? "").includes("text/markdown"),
  homeMd.response.headers.get("content-type") ?? `status ${homeMd.status}`,
);

const vary = homeMd.response.headers.get("vary") ?? "";
check(
  "Vary includes Accept",
  vary
    .split(",")
    .map((token) => token.trim().toLowerCase())
    .includes("accept"),
  vary || "(missing)",
);

const sibling = await get("/index.md");
check(
  "/index.md is markdown",
  sibling.status === 200 &&
    (sibling.response.headers.get("content-type") ?? "").includes("text/markdown"),
);

const sitemap = await get("/sitemap.xml");
check(
  "/sitemap.xml lists only the homepage",
  sitemap.status === 200 &&
    sitemap.body.includes("<loc>https://vishalk.com/</loc>") &&
    !sitemap.body.includes("/work/") &&
    sitemap.body.includes("<urlset"),
);

const llms = await get("/llms.txt");
check(
  "/llms.txt matches public text",
  llms.status === 200 &&
    llms.body.includes("PDFGrid") &&
    llms.body === sibling.body &&
    sibling.body === homeMd.body,
);

const robots = await get("/robots.txt");
check("robots.txt HTTP 200", robots.status === 200, `status ${robots.status}`);
check(
  "robots.txt is not Cloudflare managed overlay",
  !/^# BEGIN Cloudflare Managed content/im.test(robots.body) &&
    !/Content-Signal:/i.test(robots.body),
);
for (const bot of BOTS) {
  const group = robots.body
    .split(/(?=user-agent:)/i)
    .find((chunk) => new RegExp(`^\\s*user-agent:\\s*${bot}\\b`, "i").test(chunk));
  const allows = Boolean(group && /allow:\s*\//i.test(group) && !/disallow:\s*\//i.test(group));
  check(`robots.txt allows ${bot}`, allows);
}

for (const bot of BOTS) {
  const probe = await get("/", { headers: { "User-Agent": BOT_UA[bot] } });
  const blocked = probe.status === 403 || /attention required/i.test(probe.body);
  check(`${bot} reaches origin`, probe.status === 200 && !blocked, `status ${probe.status}`);
}

if (failures.length > 0) {
  console.log(`\n${failures.length} failed`);
  process.exit(1);
}
console.log("\nall checks passed");
