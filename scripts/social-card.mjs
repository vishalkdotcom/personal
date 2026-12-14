// Run after bun run build to reuse the actual wordmark, shelf, fonts and colours.
import { chromium } from "playwright";
import { existsSync } from "node:fs";
import { preview } from "astro";

const browser = await chromium.launch({
  executablePath: existsSync("/usr/bin/chromium") ? "/usr/bin/chromium" : undefined,
});
const server = await preview({ server: { host: "127.0.0.1", port: 4380 } });
try {
  const page = await browser.newPage({
    viewport: { width: 1200, height: 630 },
    reducedMotion: "reduce",
  });
  await page.route(/^https:/, (request) => request.abort());
  await page.goto("http://127.0.0.1:" + server.port + "/");
  await page.locator(".intro div p").evaluate((p) => {
    p.textContent = p.textContent.split(" · ")[0];
  });
  await page.addStyleTag({
    content: `
    .portfolio :is(nav, .statement, .sectiontitle, .caption, .blurb, #work, .dark, footer) {display:none}
    .portfolio {height:630px;overflow:hidden;position:relative}
    .portfolio::before {content:"";position:absolute;inset:0;background:radial-gradient(#302d2638 1px,transparent 1.4px) 0 0/12px 12px;
      mask-image:linear-gradient(90deg,black,transparent 21%,transparent 79%,black)}
    .portfolio header {height:88px;border:0;justify-content:center;padding:14px 0 0}
    .portfolio .home svg {width:171px}
    .portfolio #shelf {padding:0}
    .portfolio .intro {display:block;text-align:center}
    .portfolio .intro h1 {font-size:88px;line-height:1.08}
    .portfolio .intro div p {font-size:34px;margin:4px auto 0;max-width:none}
    .portfolio .shelf {width:1064px;margin:60px auto 0;gap:94px;position:relative;right:7px;padding:0}
    .portfolio .box {margin:0}
  `,
  });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: "public/vishal-kumar.png" });
} finally {
  await browser.close();
  await server.stop();
}
