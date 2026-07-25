import { siteConfig } from "@/data/portfolio";
import { buildModel } from "./viz/model";

const model = buildModel();

const pad = (n: number) => String(n).padStart(2, "0");

const stats = [
  { v: pad(model.totals.years), k: "Years" },
  { v: pad(model.totals.roles), k: "Roles" },
  { v: pad(model.totals.threads), k: "Threads" },
];

export default function Hero() {
  return (
    <header className="shell pt-6 pb-12 md:pb-16">
      {/* masthead */}
      <div className="flex items-center justify-between border-b border-rule pb-3">
        <span className="tag !text-mark hidden sm:block">{siteConfig.title}</span>
        <span className="tag !text-mark sm:hidden" aria-hidden="true">
          AH
        </span>
        <nav aria-label="Sections" className="flex gap-5">
          <a href="#record" className="tag hover:!text-mark">
            Record
          </a>
          <a href="#work" className="tag hover:!text-mark">
            Work
          </a>
          <a href="#contact" className="tag hover:!text-mark">
            Contact
          </a>
        </nav>
      </div>

      {/* the one large display moment */}
      <h1
        aria-label={siteConfig.name}
        className="mt-10 font-bold uppercase md:mt-14"
        style={{
          fontSize: "clamp(2.75rem, 11.4vw, 10.5rem)",
          lineHeight: 0.85,
          letterSpacing: "-0.042em",
          animation: "ah-rise 900ms cubic-bezier(.2,.7,.2,1) both",
        }}
      >
        <span className="block">Abdelhameed</span>
        <span className="block text-mark-2">Hassan</span>
      </h1>

      {/* the spine: five roles, drawn to scale on the same axis as The Record */}
      <div
        className="mt-8 md:mt-12"
        style={{ animation: "ah-fade 900ms 320ms cubic-bezier(.2,.7,.2,1) both" }}
      >
        {/* width = duration, brightness = recency. Same axis as The Record. */}
        <div className="flex h-6 w-full gap-[3px]" aria-hidden="true">
          {model.bands.map((b, i) => (
            <span
              key={b.id}
              style={{
                flexGrow: b.f1 - b.f0,
                background: b.current
                  ? "#F2A93B"
                  : `rgba(244,241,234,${0.1 + i * 0.055})`,
              }}
            />
          ))}
        </div>
        <div className="mt-2 flex justify-between">
          <span className="tag !text-mark-3 tnum">
            {model.first.replace("-", ".")}
          </span>
          <span className="tag !text-mark-3">Now</span>
        </div>
      </div>

      <div
        className="mt-10 grid gap-10 md:mt-14 md:grid-cols-[1fr_auto] md:items-end md:gap-16"
        style={{ animation: "ah-fade 900ms 480ms cubic-bezier(.2,.7,.2,1) both" }}
      >
        <div className="max-w-[46ch]">
          <p className="text-[1.0625rem] leading-[1.5] text-mark-2 sm:text-[1.1875rem]">
            Six years of frontend engineering, drawn from the record. Every mark
            below is a month I actually shipped.
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <a
              href="#record"
              className="tag !text-ground bg-commerce px-4 py-3 transition-opacity hover:opacity-85"
            >
              Read the diagram
            </a>
            <a
              href="#contact"
              className="tag border border-rule px-4 py-3 transition-colors hover:!text-mark hover:border-mark-3"
            >
              Get in touch
            </a>
          </div>
        </div>

        <dl className="flex gap-8 sm:gap-12">
          {stats.map((s) => (
            <div key={s.k} className="border-t border-rule pt-2">
              <dd className="tnum text-[2rem] leading-none font-semibold tracking-[-0.03em] sm:text-[2.5rem]">
                {s.v}
              </dd>
              <dt className="tag mt-2">{s.k}</dt>
            </div>
          ))}
        </dl>
      </div>
    </header>
  );
}
