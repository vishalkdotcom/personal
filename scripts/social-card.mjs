// Run after bun run build to reuse the rendered wordmark, cover art and fonts.
import { chromium } from "playwright";
import { existsSync } from "node:fs";
import { preview } from "astro";

const browser = await chromium.launch({
  executablePath: existsSync("/usr/bin/chromium") ? "/usr/bin/chromium" : undefined,
});
const server = await preview({ server: { host: "127.0.0.1", port: 4380 } });
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  await page.route("https://**", (request) => request.abort());
  await page.goto("http://127.0.0.1:" + server.port + "/");
  await page.addStyleTag({
    content: `
    .portfolio :is(nav, .statement, .sectiontitle, .caption, .blurb, #work, .dark, footer) {display:none;}
    .portfolio header {position:absolute; top:71px; right:80px; border:0; width:auto;}
    .portfolio .home svg {width:210px;}
    .portfolio #shelf {padding-top:52px}
    .portfolio .intro {width:calc(100% - 156px);}
    .portfolio .intro h1 {font-size:94px;}
    .portfolio .intro div p {font-size:30px; margin-top:10px;}
    .portfolio .shelf {width:1040px; margin:61px auto 0;gap:52px;padding:0;}
  `,
  });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: "public/og.png" });
} finally {
  await browser.close();
  await server.stop();
}
