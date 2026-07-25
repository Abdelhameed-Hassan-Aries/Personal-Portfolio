import puppeteer from "puppeteer-core";
import { mkdirSync } from "node:fs";
const CHROME = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const BASE = process.env.SHOT_BASE ?? "http://localhost:4360";
const OUT = process.env.SHOT_OUT ?? "./shots";
const CALM = process.env.SHOT_CALM === "1";
mkdirSync(OUT, { recursive: true });
const vps = [
  { n: "desktop", w: 1440, h: 900 },
  { n: "tablet", w: 768, h: 1024 },
  { n: "mobile", w: 390, h: 844 },
];
const b = await puppeteer.launch({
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
for (const v of vps) {
  const p = await b.newPage();
  await p.setViewport({ width: v.w, height: v.h, deviceScaleFactor: 1 });
  if (CALM) {
    await p.emulateMediaFeatures([
      { name: "prefers-reduced-motion", value: "reduce" },
    ]);
  }
  p.on("console", (m) => {
    if (m.type() === "error") console.log(`[${v.n}]`, m.text());
  });
  p.on("pageerror", (e) => console.log(`[${v.n}] PAGEERROR`, String(e)));
  await p.goto(BASE, { waitUntil: "networkidle2", timeout: 90000 });
  await new Promise((r) => setTimeout(r, 3000));
  if (v.n === "desktop") {
    const words = await p.evaluate(
      () => document.body.innerText.trim().split(/\s+/).filter(Boolean).length,
    );
    const overflow = await p.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth + 1,
    );
    console.log(
      `WORD COUNT: ${words} (budget 350, ceiling 450)   h-overflow: ${overflow}`,
    );
  }
  const total = await p.evaluate(() => document.body.scrollHeight);
  const steps = Math.min(9, Math.max(1, Math.ceil(total / v.h)));
  for (let i = 0; i < steps; i++) {
    await p.evaluate((y) => window.scrollTo(0, y), i * v.h);
    await new Promise((r) => setTimeout(r, 1600));
    await p.screenshot({
      path: `${OUT}/${v.n}-${String(i).padStart(2, "0")}.png`,
    });
  }
  await p.close();
}
await b.close();
