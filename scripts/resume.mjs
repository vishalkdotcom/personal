import { chromium } from "playwright";
import { existsSync, readFileSync, writeFileSync } from "node:fs";

const browser = await chromium.launch({
  executablePath: existsSync("/usr/bin/chromium") ? "/usr/bin/chromium" : undefined,
});
try {
  const page = await browser.newPage();
  const source = readFileSync(new URL("../resume/index.html", import.meta.url), "utf8");
  const font = "../public/fonts/dm-sans-latin.woff2";
  const data = readFileSync(new URL(font, import.meta.url)).toString("base64");
  await page.setContent(source.replace(font, "data:font/woff2;base64," + data));
  await page.evaluate(async () => {
    await document.fonts.ready;
    if (!(await document.fonts.load("10pt DM")).length) throw new Error("Missing DM Sans");
  });
  const pdf = await page.pdf({ preferCSSPageSize: true, tagged: true });
  if (pdf.toString("latin1").match(/\/Type\s*\/Page\b/g)?.length !== 1)
    throw new Error("Expected a single page");
  writeFileSync(new URL("../public/vishal-cv.pdf", import.meta.url), pdf);
} finally {
  await browser.close();
}
