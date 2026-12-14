// Render the same pixel artwork for Apple devices, search results and older browsers.
import { chromium } from "playwright";
import { existsSync, readFileSync, writeFileSync } from "node:fs";

const svg = readFileSync("public/vishal.svg", "utf8");
const browser = await chromium.launch({
  executablePath: existsSync("/usr/bin/chromium") ? "/usr/bin/chromium" : undefined,
});
try {
  const page = await browser.newPage();
  await page.setContent(`<style>body{margin:0}svg{display:block;width:100%}</style>${svg}`);
  async function render(size) {
    await page.setViewportSize({ width: size, height: size });
    return page.screenshot({ omitBackground: true });
  }

  const sizes = [16, 32, 48];
  const header = Buffer.alloc(6 + sizes.length * 16);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(sizes.length, 4);
  const buffers = [header];
  let offset = header.length;
  for (const [i, size] of sizes.entries()) {
    const png = await render(size);
    const entry = 6 + i * 16;
    header[entry] = header[entry + 1] = size;
    header.writeUInt16LE(1, entry + 4);
    header.writeUInt16LE(32, entry + 6);
    header.writeUInt32LE(png.length, entry + 8);
    header.writeUInt32LE(offset, entry + 12);
    buffers.push(png);
    offset += png.length;
  }
  writeFileSync("public/favicon.ico", Buffer.concat(buffers));
  writeFileSync("public/vishal-96.png", await render(96));
  await page.addStyleTag({ content: "body{background:#f5f2eb;padding:26px}" });
  writeFileSync("public/apple-touch-icon.png", await render(180));
} finally {
  await browser.close();
}
