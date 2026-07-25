import puppeteer from "puppeteer-core";
import { mkdirSync } from "node:fs";

const CHROME = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const BASE = process.env.SHOT_BASE ?? "http://localhost:4320";
const OUT = process.env.SHOT_OUT ?? "./shots";
const REDUCED = process.env.SHOT_REDUCED === "1";
const ONLY = process.env.SHOT_ONLY;
mkdirSync(OUT, { recursive: true });

const allViewports = [
  { name: "desktop", width: 1440, height: 900 },
  { name: "tablet", width: 768, height: 1024 },
  { name: "mobile", width: 390, height: 844 },
];
const viewports = ONLY
  ? allViewports.filter((v) => v.name === ONLY)
  : allViewports;

const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: true,
  args: [
    "--use-gl=angle",
    "--use-angle=swiftshader",
    "--enable-unsafe-swiftshader",
    "--hide-scrollbars",
    "--no-sandbox",
  ],
});

for (const vp of viewports) {
  const page = await browser.newPage();
  await page.setViewport({
    width: vp.width,
    height: vp.height,
    deviceScaleFactor: 1,
  });
  if (REDUCED) {
    await page.emulateMediaFeatures([
      { name: "prefers-reduced-motion", value: "reduce" },
    ]);
  }
  page.on("console", (m) => {
    const type = m.type();
    if (type === "error" || type === "warn") {
      console.log(`[${vp.name}] console ${type}:`, m.text());
    }
  });
  page.on("pageerror", (e: unknown) =>
    console.log(`[${vp.name}] pageerror:`, (e as Error)?.message ?? e),
  );
  await page.goto(`${BASE}${BASE.includes("?") ? "&" : "?"}shot=1`, {
    waitUntil: "networkidle2",
    timeout: 90000,
  });
  await new Promise((r) => setTimeout(r, 5000));

  /* Headless Chrome rasterises WebGL through SwiftShader, and its
     compositor readback during a screenshot reliably kills the context.
     So: read the rendered frame out from inside the page (the canvas is
     created with preserveDrawingBuffer in ?shot=1 mode) and swap in a
     plain <img>. What gets captured afterwards is the real render, with
     no live GL context left to lose. */
  const baked = await page.evaluate(async () => {
    const canvases = Array.from(document.querySelectorAll("canvas"));
    let count = 0;
    for (const canvas of canvases) {
      try {
        const url = canvas.toDataURL("image/png");
        if (url.length < 2000) continue;
        const img = document.createElement("img");
        img.src = url;
        img.style.cssText = "display:block;width:100%;height:100%";
        await img.decode();
        canvas.replaceWith(img);
        count += 1;
      } catch {
        /* nothing to bake */
      }
    }
    return count;
  });
  console.log(`[${vp.name}] baked ${baked} canvas frame(s)`);
  await new Promise((r) => setTimeout(r, 800));

  const total = await page.evaluate(() => document.body.scrollHeight);
  const steps = Math.min(16, Math.max(1, Math.ceil(total / vp.height)));
  for (let i = 0; i < steps; i++) {
    await page.evaluate((y) => window.scrollTo(0, y), i * vp.height);
    await new Promise((r) => setTimeout(r, 1600));
    await page.screenshot({
      path: `${OUT}/${vp.name}-${String(i).padStart(2, "0")}.png`,
      captureBeyondViewport: false,
      optimizeForSpeed: true,
    });
  }
  await page.close();
}
await browser.close();
console.log("shots written to", OUT);
