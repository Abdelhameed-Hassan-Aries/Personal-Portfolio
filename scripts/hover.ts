import puppeteer from "puppeteer-core";
import { mkdirSync } from "node:fs";
const CHROME = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
mkdirSync("./shots", { recursive: true });
const b = await puppeteer.launch({
  executablePath: CHROME,
  headless: true,
  args: ["--no-sandbox", "--hide-scrollbars"],
});
const p = await b.newPage();
await p.setViewport({ width: 1440, height: 900 });
p.on("console", (m) => {
  if (m.type() === "error") console.log("CONSOLE ERROR", m.text());
});
p.on("pageerror", (e) => console.log("PAGEERROR", String(e)));
await p.goto("http://localhost:4370", { waitUntil: "networkidle2" });
await p.evaluate(() => {
  const el = document.querySelector("#record > div") as HTMLElement;
  const top = el.getBoundingClientRect().top + window.scrollY;
  window.scrollTo(0, top + (el.offsetHeight - window.innerHeight) * 0.8);
});
await new Promise((r) => setTimeout(r, 2500));
const boxes = await p.$$eval("g[role=listitem]", (n) =>
  n.map((e) => {
    const r = (e as SVGGElement).getBoundingClientRect();
    return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
  }),
);
await p.mouse.move(boxes[8].x, boxes[8].y); // Shopify Liquid
await new Promise((r) => setTimeout(r, 900));
await p.screenshot({ path: "./shots/desktop-hover.png" });
await b.close();
