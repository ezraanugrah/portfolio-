#!/usr/bin/env node
// Builds the portfolio PDF from the website itself.
//
//   cd tools/portfolio-pdf
//   npm install          (first time)
//   npm run build        -> ../../public/Ezra-Alfa-Anugrahni-Portfolio.pdf
//
// What it does:
//   1. Serves this folder's website locally and opens index.html, to read the
//      texts, social links, projects and achievements exactly as the site
//      shows them (Indonesian, the site's default language).
//   2. Lays them out as A4 pages (template.mjs + portfolio.css).
//   3. Checks that every image loaded and that nothing runs off a page, and
//      stops if something does.
//   4. Prints the pages to PDF with Chromium, then adds the document details
//      and the bookmarks (finish.mjs).
//
// Options:
//   --shots   also save a PNG of every page in .build/pages/ (for a quick look)
//   --force   write the PDF even when a check fails
//
// The PDF is written to the website's "public" folder. Its short public
// address, /portfolio.pdf, is set up in vercel.json. That file also tells
// Vercel to keep serving the whole website: on its own, a folder named
// "public" makes Vercel serve only that folder, and the website goes 404.
// Keep the two together.
import fs from "node:fs/promises";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
import { OUTPUT_NAME } from "./content.mjs";
import { finishPdf } from "./finish.mjs";
import { renderDocument } from "./template.mjs";

const TOOL_DIR = path.dirname(fileURLToPath(import.meta.url));
const SITE_DIR = path.resolve(TOOL_DIR, "../..");
const BUILD_DIR = path.join(TOOL_DIR, ".build");
const OUT_FILE = path.join(SITE_DIR, "public", OUTPUT_NAME);
const ARGS = new Set(process.argv.slice(2));

// Images marked data-dpi are resampled to this many pixels per inch of their
// printed size and stored as JPEG; the site's own JPEGs go in untouched.
const JPEG_QUALITY = 0.9;

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".mjs": "application/javascript; charset=utf-8",
  ".json": "application/json",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
  ".woff2": "font/woff2",
};

/** Serves the website folder on a free local port. */
function startServer() {
  const server = http.createServer(async (req, res) => {
    try {
      const pathname = decodeURIComponent(new URL(req.url, "http://localhost").pathname);
      const file = path.resolve(SITE_DIR, "." + (pathname.endsWith("/") ? pathname + "index.html" : pathname));
      if (file !== SITE_DIR && !file.startsWith(SITE_DIR + path.sep)) throw new Error("outside the site");
      const body = await fs.readFile(file);
      res.writeHead(200, {
        "Content-Type": MIME[path.extname(file).toLowerCase()] || "application/octet-stream",
        "Cache-Control": "no-store",
      });
      res.end(body);
    } catch {
      res.writeHead(404, { "Content-Type": "text/plain" });
      res.end("Not found");
    }
  });
  return new Promise((resolve) => {
    server.listen(0, "127.0.0.1", () => resolve({ server, origin: `http://127.0.0.1:${server.address().port}` }));
  });
}

/** Playwright's own Chromium when it is installed, otherwise Google Chrome. */
async function launchBrowser() {
  try {
    return await chromium.launch();
  } catch {
    return await chromium.launch({ channel: "chrome" });
  }
}

/** Reads the content of the live pages: texts, links and the data lists. */
async function readSite(browser, origin) {
  const context = await browser.newContext({ locale: "id-ID" });
  // Only the site's own files are needed; icon kits and web fonts are skipped.
  await context.route("**/*", (route) =>
    route.request().url().startsWith(origin) ? route.continue() : route.abort()
  );
  const page = await context.newPage();
  await page.goto(`${origin}/index.html`, { waitUntil: "load" });
  const site = await page.evaluate(() => ({
    lang: document.documentElement.lang,
    text: Object.fromEntries(
      [...document.querySelectorAll("[data-i18n]")].map((el) => [el.dataset.i18n, el.innerHTML.trim().replace(/\s+/g, " ")])
    ),
    socials: [...document.querySelectorAll(".social-icons a")].map((a) => a.href),
    /* global CATEGORIES, PROJECTS, ACHIEVEMENTS */
    categories: CATEGORIES,
    projects: PROJECTS,
    achievements: ACHIEVEMENTS,
  }));
  await context.close();
  if (site.lang !== "id") throw new Error(`Expected the site to open in Indonesian, got "${site.lang}".`);
  return site;
}

/** Every fact content.mjs attributes to the site must still be in its text. */
function checkSources(site, sources) {
  const haystack = Object.values(site.text).join(" ").replace(/<[^>]+>/g, "").toLowerCase();
  return sources
    .filter((source) => !haystack.includes(source.toLowerCase()))
    .map((source) => `content.mjs says the site states "${source}", but the site's text no longer does.`);
}

/** Resamples the large images to their printed size (see JPEG_QUALITY). */
function optimizeImages(page) {
  return page.evaluate(async (quality) => {
    const saved = [];
    for (const img of document.querySelectorAll("img[data-dpi]")) {
      await img.decode();
      const inches = img.getBoundingClientRect().width / 96;
      const width = Math.min(img.naturalWidth, Math.ceil(inches * Number(img.dataset.dpi)));
      const height = Math.round((img.naturalHeight * width) / img.naturalWidth);
      const bitmap = await createImageBitmap(img, { resizeWidth: width, resizeHeight: height, resizeQuality: "high" });
      const canvas = Object.assign(document.createElement("canvas"), { width, height });
      canvas.getContext("2d").drawImage(bitmap, 0, 0);
      const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", quality));
      saved.push({ src: img.getAttribute("src"), width, height, bytes: blob.size });
      img.src = URL.createObjectURL(blob);
      await img.decode();
    }
    return saved;
  }, JPEG_QUALITY);
}

/** Looks for anything that did not load or does not fit its page or its box. */
function inspectLayout(page, weights) {
  return page.evaluate(async (weights) => {
    const EPS = 0.75; // px
    const problems = [];
    const describe = (el) =>
      `<${el.tagName.toLowerCase()}${el.className && typeof el.className === "string" ? "." + el.className.trim().split(/\s+/).join(".") : ""}> "${(el.textContent || el.alt || "").trim().replace(/\s+/g, " ").slice(0, 50)}"`;

    for (const weight of weights) {
      if (!document.fonts.check(`${weight} 12px Poppins`)) problems.push(`Font Poppins ${weight} did not load.`);
    }
    for (const img of document.images) {
      if (!img.complete || !img.naturalWidth) problems.push(`Image did not load: ${img.getAttribute("src")}`);
    }

    const mm = (px) => Math.round((px * 25.4) / 96);
    const pages = [...document.querySelectorAll(".page")].map((pageEl, index) => {
      const number = index + 1;
      const body = pageEl.querySelector(".page__body");
      const box = body.getBoundingClientRect();
      const sheet = pageEl.getBoundingClientRect();
      if (Math.abs(sheet.height - (297 * 96) / 25.4) > 1) problems.push(`Page ${number} is ${mm(sheet.height)}mm tall, not 297mm.`);

      let lowest = box.top;
      for (const el of body.querySelectorAll("*")) {
        // Decoration, and the logo (drawn larger than its round window on purpose).
        if (el.closest("[data-deco]") || el.closest(".logo") || (el.closest("svg") && el.tagName !== "svg")) continue;
        const r = el.getBoundingClientRect();
        if (!r.width && !r.height) continue;
        // The lowest piece of actual content (boxes may stretch to the page's end).
        if (!el.closest(".closing") && (!el.childElementCount || el.tagName === "svg")) lowest = Math.max(lowest, r.bottom);

        if (r.bottom > box.bottom + EPS || r.top < box.top - EPS || r.right > box.right + EPS || r.left < box.left - EPS) {
          problems.push(`Page ${number}: runs off the page area by ${mm(Math.max(r.bottom - box.bottom, box.top - r.top, r.right - box.right, box.left - r.left))}mm: ${describe(el)}`);
          continue;
        }
        // (An inline box is taller than its line by design; only real boxes are compared.)
        const parent = el.parentElement.getBoundingClientRect();
        if (getComputedStyle(el).display === "inline") continue;
        if (r.right > parent.right + EPS || r.left < parent.left - EPS || r.bottom > parent.bottom + EPS || r.top < parent.top - EPS) {
          problems.push(`Page ${number}: sticks out of its box: ${describe(el)}`);
        }
        if (el.scrollWidth > el.clientWidth + 1 && getComputedStyle(el).overflowX !== "visible") {
          problems.push(`Page ${number}: content is cut off sideways: ${describe(el)}`);
        }
        if (el.hasAttribute("data-one-line") && new Set([...el.children].map((c) => Math.round(c.getBoundingClientRect().top))).size > 1) {
          problems.push(`Page ${number}: wraps onto a second line: ${describe(el)}`);
        }
      }
      return { number, filled: Math.round(((lowest - box.top) / box.height) * 100), free: mm(box.bottom - lowest) };
    });
    return { problems, pages };
  }, weights);
}

async function main() {
  const { server, origin } = await startServer();
  const browser = await launchBrowser();
  try {
    const site = await readSite(browser, origin);
    const { html, pageCount, sources, weights, details } = renderDocument(site);
    const problems = checkSources(site, sources);

    await fs.mkdir(BUILD_DIR, { recursive: true });
    await fs.writeFile(path.join(BUILD_DIR, "portfolio.html"), html);

    const context = await browser.newContext({ viewport: { width: 794, height: 1123 }, deviceScaleFactor: 2 });
    const page = await context.newPage();
    await page.emulateMedia({ media: "print" });
    await page.goto(`${origin}/tools/portfolio-pdf/.build/portfolio.html`, { waitUntil: "load" });
    await page.evaluate((weights) => Promise.all(weights.map((w) => document.fonts.load(`${w} 12px Poppins`))), weights);
    await page.evaluate(() => document.fonts.ready);

    const layout = await inspectLayout(page, weights);
    problems.push(...layout.problems);
    const images = await optimizeImages(page);

    console.log("Pages (how much of each page's height is used):");
    for (const p of layout.pages) console.log(`  ${String(p.number).padStart(2)}  ${String(p.filled).padStart(3)}%   ${p.free}mm free`);

    if (ARGS.has("--shots")) {
      const dir = path.join(BUILD_DIR, "pages");
      await fs.rm(dir, { recursive: true, force: true });
      await fs.mkdir(dir, { recursive: true });
      const sheets = page.locator(".page");
      for (let i = 0; i < pageCount; i++) {
        await sheets.nth(i).screenshot({ path: path.join(dir, `page-${String(i + 1).padStart(2, "0")}.png`) });
      }
      console.log(`Page images: ${path.relative(process.cwd(), dir)}/`);
    }

    if (problems.length) {
      console.error(`\n${problems.length} problem(s):`);
      for (const problem of problems) console.error(`  - ${problem}`);
      if (!ARGS.has("--force")) {
        console.error("\nNo PDF written. Fix the layout or the content, or pass --force.");
        process.exitCode = 1;
        return;
      }
    }

    // Bookmarks: where each section starts (in points from its page's top,
    // a little above the heading).
    const outline = await page.evaluate(() =>
      [...document.querySelectorAll("[data-outline]")].map((el) => {
        const sheet = el.closest(".page");
        const top = el.getBoundingClientRect().top - sheet.getBoundingClientRect().top;
        return { title: el.dataset.outline, page: Number(sheet.dataset.page), top: Math.max(0, top * 0.75 - 28) };
      })
    );

    const printed = await page.pdf({
      width: "210mm",
      height: "297mm",
      margin: { top: "0", right: "0", bottom: "0", left: "0" },
      printBackground: true,
      preferCSSPageSize: true,
      tagged: true,
    });
    await fs.mkdir(path.dirname(OUT_FILE), { recursive: true });
    await fs.writeFile(OUT_FILE, await finishPdf(printed, details, outline));

    const pdf = await fs.readFile(OUT_FILE);
    const counted = Math.max(0, ...[...pdf.toString("latin1").matchAll(/\/Type\s*\/Pages\b[^>]*?\/Count\s+(\d+)/g)].map((m) => Number(m[1])));
    console.log(`\nImages resampled: ${images.length} (${(images.reduce((sum, i) => sum + i.bytes, 0) / 1024).toFixed(0)} KB)`);
    console.log(`${path.relative(process.cwd(), OUT_FILE)}: ${counted} pages, ${(pdf.length / 1024 / 1024).toFixed(2)} MB`);
    if (counted !== pageCount) {
      console.error(`Expected ${pageCount} pages, the PDF has ${counted}.`);
      process.exitCode = 1;
    }
  } finally {
    await browser.close();
    server.close();
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
