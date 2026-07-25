import puppeteer from "puppeteer-core";
const CHROME = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const b = await puppeteer.launch({
  executablePath: CHROME,
  headless: true,
  args: ["--no-sandbox", "--hide-scrollbars"],
});
const p = await b.newPage();
await p.setViewport({ width: 1440, height: 900 });
await p.goto("http://localhost:4370", { waitUntil: "networkidle2" });
await p.evaluate(() => {
  const el = document.querySelector("#record > div") as HTMLElement;
  const top = el.getBoundingClientRect().top + window.scrollY;
  window.scrollTo(0, top + (el.offsetHeight - window.innerHeight) * 0.8);
});
await new Promise((r) => setTimeout(r, 3000));
console.log(
  JSON.stringify(
    await p.evaluate(() => {
      const count = (s: string) => s.trim().split(/\s+/).filter(Boolean).length;
      const dom = count(document.body.innerText);
      const svg = [...document.querySelectorAll("svg text")]
        .map((t) => t.textContent ?? "")
        .join(" ");
      return { domInnerText: dom, svgLabels: count(svg), total: dom + count(svg) };
    }),
  ),
);
await p.close();
await b.close();
