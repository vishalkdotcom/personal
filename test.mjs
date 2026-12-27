import { chromium } from "playwright";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { preview } from "astro";
const server = await preview({ server: { host: "127.0.0.1", port: 4379 } });
const origin = "http://127.0.0.1:" + server.port;
const b = await chromium.launch({
  executablePath: existsSync("/usr/bin/chromium") ? "/usr/bin/chromium" : undefined,
});

async function checkMetadata(page) {
  const tag = (name) =>
    page.locator(`meta[name="${name}"],meta[property="${name}"]`).getAttribute("content");
  const home = "https://vishalk.com/";
  const image = home + "vishal-kumar.png";
  const title = await page.title();
  assert.match(title, /Vishal Kumar.*Senior Product Engineer/);
  const description = await tag("description");
  assert.match(description, /awesomeapps\.org/);
  assert.equal(await tag("robots"), "max-image-preview:large");
  assert.equal(await tag("og:url"), home);
  assert.equal(await tag("twitter:card"), "summary_large_image");
  for (const prefix of ["og", "twitter"]) {
    assert.equal(await tag(prefix + ":title"), title);
    assert.equal(await tag(prefix + ":description"), description);
    assert.equal(await tag(prefix + ":image"), image);
    assert.match(await tag(prefix + ":image:alt"), /Vishal Kumar.*awesomeapps\.org/);
  }
  const data = JSON.parse(await page.locator('script[type="application/ld+json"]').textContent());
  assert.equal(data["@context"], "https://schema.org");
  const node = (type) => data["@graph"].find((item) => item["@type"] === type);
  const profile = node("ProfilePage");
  const person = node("Person");
  assert.equal(profile.url, home);
  assert.equal(profile.mainEntity["@id"], person["@id"]);
  assert.equal(profile.isPartOf["@id"], node("WebSite")["@id"]);
  assert.equal(node("WebSite").publisher["@id"], person["@id"]);
  assert.equal(profile.primaryImageOfPage["@id"], node("ImageObject")["@id"]);
  assert.equal(node("ImageObject").url, image);
  assert.equal(person.name, await page.innerText("h1"));
  assert.deepEqual(
    person.sameAs,
    await page.locator('footer a[href^="https:"]').evaluateAll((links) => links.map((a) => a.href)),
  );
  // The portfolio lists selected work. App-specific rich results belong on the product sites.
  for (const project of profile.mentions) {
    assert.equal(project["@type"], project.name === "awesomeapps.org" ? "WebSite" : "CreativeWork");
  }
  assert.deepEqual(
    profile.mentions.map((p) => new URL(p.url).href),
    await page.locator(".package").evaluateAll((links) => links.map((a) => a.href)),
  );

  for (const [path, width, height] of [
    ["/vishal-kumar.png", 1200, 630],
    ["/vishal-96.png", 96, 96],
    ["/apple-touch-icon.png", 180, 180],
  ]) {
    const res = await page.request.get(origin + path);
    assert.equal(res.headers()["content-type"], "image/png");
    const png = await res.body();
    assert.equal(png.readUInt32BE(16), width);
    assert.equal(png.readUInt32BE(20), height);
  }
  const icons = await page
    .locator('link[rel="icon"],link[rel="apple-touch-icon"]')
    .evaluateAll((links) => links.map((l) => l.getAttribute("href")));
  assert.deepEqual(icons, [
    "/favicon.ico",
    "/vishal-96.png",
    "/vishal.svg",
    "/apple-touch-icon.png",
  ]);
  const svg = await page.request.get(origin + "/vishal.svg");
  assert.match(svg.headers()["content-type"], /image\/svg\+xml/);
  assert.match(await svg.text(), /<title>Vishal Kumar<\/title>/);
  const ico = await (await page.request.get(origin + "/favicon.ico")).body();
  assert.deepEqual([ico[6], ico[22], ico[38]], [16, 32, 48]);
  const sitemap = await (await page.request.get(origin + "/sitemap.xml")).text();
  assert.deepEqual(sitemap.match(/<loc>.*?<\/loc>/g), [`<loc>${home}</loc>`]);
  await page.goto(origin + "/404.html");
  assert.equal(await tag("robots"), "noindex");
  assert.equal(
    await page
      .locator(
        'link[rel=canonical],meta[property^="og:"],meta[name^="twitter:"],script[type="application/ld+json"]',
      )
      .count(),
    0,
  );
}

async function checkLinks(page) {
  const links = await page.locator("a").evaluateAll((items) =>
    items.map((link) => ({
      href: link.getAttribute("href"),
      download: link.hasAttribute("download"),
      target: link.target,
      safe: link.relList.contains("noopener"),
      description: document.getElementById(link.getAttribute("aria-describedby"))?.textContent,
    })),
  );
  for (const link of links) {
    if (link.href.startsWith("https://") || (link.href === "/vishal-cv.pdf" && !link.download)) {
      assert.equal(link.target, "_blank", link.href);
      assert(link.safe, link.href);
      assert.equal(link.description, "Opens in a new tab", link.href);
    } else {
      assert.equal(link.target, "", link.href);
    }
  }
  assert.equal(
    await page.locator('a[href="/vishal-cv.pdf"][download="Vishal-Kumar-Resume.pdf"]').count(),
    1,
  );
}

try {
  for (const width of [1440, 881, 390, 320]) {
    const p = await b.newPage({
      viewport: { width, height: 900 },
      hasTouch: width < 900,
      isMobile: width < 900,
      reducedMotion: width === 320 ? "reduce" : "no-preference",
    });
    p.setDefaultTimeout(5500);
    p.on("pageerror", (e) => {
      throw e;
    });
    await p.goto(origin);
    await p.waitForSelector(".package");
    await checkLinks(p);
    await p.evaluate(() => document.fonts.ready);
    await p.waitForTimeout(160);

    assert.deepEqual(await p.evaluate(() => [document.documentElement.scrollWidth, innerWidth]), [
      width,
      width,
    ]);
    if (width === 1440) {
      await p.hover(".package");
      await p.waitForTimeout(210);
      assert(
        await p
          .locator(".box")
          .first()
          .evaluate((x) => getComputedStyle(x).transitionDuration === "0.18s"),
      );
    }
    if (width === 320)
      assert(
        await p
          .locator(".box")
          .first()
          .evaluate((x) => getComputedStyle(x).transitionDuration === "0s"),
      );
    assert.equal(await p.locator("dialog,template").count(), 0);
    assert.equal(await p.locator(".entry .desc:visible").count(), 3);
    const caseLink = p.getByRole("link", { name: "AwesomeApps case study" });
    await caseLink.focus();
    await p.keyboard.press("Enter");
    assert.equal(new URL(p.url()).hash, "#awesomeapps-case-study");
    assert(
      await p.getByRole("heading", { name: "Building trust into software discovery" }).isVisible(),
    );
    for (const link of await p.locator(".case-link, .case-visit, .case-links a").all()) {
      assert(await link.evaluate((el) => el.offsetHeight >= 44 && el.offsetWidth >= 44));
    }
    for (const item of await p.locator(".package").all()) {
      await item.focus();
      assert(await item.evaluate((el) => el === document.activeElement));
      assert(await item.locator(".caption svg").isVisible());
      assert(await item.locator(".caption").evaluate((el) => el.scrollWidth <= el.clientWidth + 1));
    }
    assert.deepEqual(
      await p.evaluate(() =>
        Array.from(document.querySelectorAll("header a,footer a,button,input,.sectiontitle a"))
          .filter(
            (el) => el.getClientRects().length && (el.offsetHeight < 44 || el.offsetWidth < 44),
          )
          .map((el) => el.outerHTML.slice(0, 90)),
      ),
      [],
    );
    await p.click(".sectiontitle a");
    assert.equal(new URL(p.url()).hash, "#work");
    assert(await p.isVisible("#labor-solutions"));
    const presets = await p.locator(".presets button").all();
    assert.equal(presets.length, 8);
    const heights = [];
    for (const preset of presets) {
      await preset.click();
      assert.equal(await p.innerText("#station"), await preset.innerText());
      assert(
        (await p.locator("#openApp").getAttribute("aria-label")).startsWith(
          "View app " + (await preset.innerText()),
        ),
      );
      assert.equal(await preset.getAttribute("aria-pressed"), "true");
      assert.equal(
        await p.locator(".ticks input").getAttribute("aria-valuetext"),
        await preset.innerText(),
      );
      assert.equal(
        await p.locator("#openApp").getAttribute("href"),
        "https://awesomeapps.org/apps/" +
          (await preset.innerText()).toLowerCase().replaceAll(" ", "-"),
      );
      assert.equal(await p.evaluate(() => document.documentElement.scrollWidth), width);
      heights.push(await p.locator(".metal").evaluate((el) => el.offsetHeight));
    }
    assert(new Set(heights).size === 1);
    await p.click("#next");
    assert((await p.innerText("#station")) === "LocalSend");
    const duration = () =>
      p.locator(".dial i").evaluate((el) => getComputedStyle(el).transitionDuration);
    assert.equal(await duration(), width === 320 ? "0s" : "0.16s");
    await p.click(".dial");
    assert((await p.innerText("#station")) === "Krita");
    await p.focus(".ticks input");
    await p.keyboard.press("ArrowRight");
    assert((await p.innerText("#station")) === "Zotero");
    assert.equal(await duration(), "0s");
    const knob = p.locator(".dial");
    await knob.scrollIntoViewIfNeeded();
    const rect = await knob.boundingBox();
    const x = rect.x + rect.width / 2,
      y = rect.y + rect.height / 2;
    await p.mouse.move(x, y);
    await p.mouse.down();
    await p.mouse.move(x - 40, y, { steps: 4 });
    assert.equal(await p.innerText("#station"), "LocalSend");
    assert.equal(await duration(), "0s");
    await p.mouse.up();
    assert.equal(await p.innerText("#station"), "LocalSend");
    await p.click("#shuffle");
    assert.notEqual(await p.innerText("#station"), "LocalSend");
    await p.focus("#prev");
    await p.keyboard.press("Enter");
    assert.equal(await duration(), "0s");
    if (width === 1440) {
      await p.emulateMedia({ reducedMotion: "reduce" });
      await p.click("#next");
      assert.equal(await duration(), "0s");
      const cover = p.locator(".box").first();
      const resting = await cover.evaluate((el) => getComputedStyle(el).transform);
      await p.hover(".package");
      assert.equal(await cover.evaluate((el) => getComputedStyle(el).transform), resting);
    }
    assert.equal(await p.locator('.presets [aria-pressed="true"]').count(), 1);
    console.log("Homepage, project links, keyboard and radio passed at " + width + "px");
    await p.close();
  }
  for (const width of [320, 820, 1440]) {
    const page = await b.newPage({ viewport: { width, height: 900 }, javaScriptEnabled: false });
    await page.goto(origin);
    await checkLinks(page);
    assert.equal(await page.locator("link[rel=alternate]").getAttribute("href"), "/index.md");
    assert.equal(
      await page.locator("link[rel=canonical]").getAttribute("href"),
      "https://vishalk.com/",
    );
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);
    assert.equal(await page.locator("h1").count(), 1);
    assert.equal(await page.locator("#radio li a:visible").count(), 8);
    assert.equal(await page.locator("#radio .metal:visible").count(), 0);
    assert.deepEqual(
      await page.locator(".package").evaluateAll((nodes) => nodes.map((n) => n.href)),
      [
        "https://awesomeapps.org/",
        "https://mcq.vishalk.com/",
        "https://pdfgrid.vishalk.com/",
        "https://qgenai.vercel.app/",
      ],
    );
    assert.equal(await page.locator('a[href="/vishal-cv.pdf"]').count(), 3);
    const pdf = await page.request.get(origin + "/vishal-cv.pdf");
    assert.equal((await pdf.body()).subarray(0, 4).toString(), "%PDF");
    for (const hash of await page
      .locator('a[href*="#"]')
      .evaluateAll((nodes) => nodes.map((n) => n.hash))) {
      assert.equal(await page.locator(hash).count(), 1);
    }
    const md = await (await page.request.get(origin + "/index.md")).text();
    assert.equal(md, await (await page.request.get(origin + "/llms.txt")).text());
    for (const node of await page
      .locator(".package .blurb, .entry .desc, .case-intro, .case-decision p, .case-outcome")
      .all()) {
      assert.ok(md.includes(await node.innerText()));
    }
    if (width === 1440) await checkMetadata(page);
    assert(!existsSync("dist/work"));
    assert(!existsSync("dist/media"));
    await page.close();
  }
} finally {
  await b.close();
  await server.stop();
}
