import puppeteer from "puppeteer-core";
const CHROME = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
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
await p.evaluate(() => window.scrollTo(0, 2600));
await new Promise((r) => setTimeout(r, 2500));

console.log("h1 count:", await p.$$eval("h1", (n) => n.length));
console.log(
  "headings:",
  await p.$$eval("h1,h2", (n) => n.map((e) => `${e.tagName}:${e.textContent}`)),
);
console.log(
  "thread aria labels:",
  await p.$$eval("g[role=listitem]", (n) =>
    n.map((e) => e.getAttribute("aria-label")),
  ),
);
// focus the first thread by tabbing from the diagram
await p.$eval("g[role=listitem]", (e) => (e as SVGGElement).focus());
await new Promise((r) => setTimeout(r, 400));
console.log(
  "focus ring:",
  await p.evaluate(() => {
    const a = document.activeElement as Element | null;
    return a
      ? `${a.tagName} ${a.getAttribute("aria-label")} outline=${getComputedStyle(a).outlineColor}`
      : "none";
  }),
);
await new Promise((r) => setTimeout(r, 500));
console.log(
  "readout after focus:",
  (
    await p.$eval("[aria-live=polite]", (e) => e.textContent)
  )?.replace(/\s+/g, " "),
);
console.log(
  "dimmed lanes:",
  await p.$$eval(
    "g[role=listitem]",
    (n) => n.filter((e) => (e as SVGGElement).style.opacity === "0.16").length,
  ),
);
await p.close();
await b.close();
