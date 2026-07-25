import Section from "@/components/ui/Section";
import SectionHead from "@/components/ui/SectionHead";
import { MaskedLines, Reveal } from "@/components/motion/Reveal";
import Parallax from "@/components/motion/Parallax";
import { practiceData } from "@/data/portfolio";

export default function Practice() {
  return (
    <Section id="practice">
      <SectionHead
        id="practice"
        index={practiceData.index}
        kicker={practiceData.kicker}
        title={practiceData.title}
        meta="Six facets"
      />

      {/* ── Pull quote against prose ─────────────────────────── */}
      <div className="mt-20 grid grid-cols-12 gap-x-6 gap-y-14 sm:mt-24 lg:gap-x-10">
        <div className="col-span-12 lg:col-span-5">
          <Parallax distance={26}>
            <Reveal>
              <span
                aria-hidden="true"
                className="mb-8 block h-px w-14 bg-accent"
              />
            </Reveal>
            <MaskedLines
              as="p"
              lines={practiceData.quote}
              className="font-display text-quote text-fg"
              stagger={0.07}
            />
          </Parallax>
        </div>

        <div className="col-span-12 flex flex-col gap-6 lg:col-span-6 lg:col-start-7">
          {practiceData.prose.map((paragraph, i) => (
            <Reveal key={i} delay={i * 0.09}>
              <p
                className={
                  i === 0
                    ? "text-lede max-w-[56ch] text-fg"
                    : "text-copy max-w-[58ch] text-fg-2"
                }
              >
                {paragraph}
              </p>
            </Reveal>
          ))}
        </div>
      </div>

      <Figures />

      {/* ── What the work consists of ────────────────────────── */}
      <div className="mt-24 sm:mt-32">
        <Reveal>
          <div className="flex items-baseline justify-between gap-6 border-b border-hairline pb-5">
            <h3 className="text-label text-fg-2 uppercase">Inside the work</h3>
            <p className="text-label hidden text-fg-3 uppercase sm:block">
              Storefront to platform
            </p>
          </div>
        </Reveal>

        <ol>
          {practiceData.facets.map((facet, i) => (
            <Reveal key={facet.name} delay={Math.min(i, 4) * 0.05}>
              <li className="grid grid-cols-12 items-baseline gap-x-6 gap-y-3 border-b border-hairline py-7 sm:py-8">
                <div className="col-span-12 flex items-baseline gap-5 lg:col-span-3">
                  <span
                    aria-hidden="true"
                    className="font-display tabular w-12 shrink-0 text-[clamp(1.5rem,2.4vw,2rem)] leading-none text-fg-4"
                  >
                    {facet.n}
                  </span>
                  <h4 className="font-display text-sub text-fg">{facet.name}</h4>
                </div>
                <p className="text-copy col-span-12 max-w-[62ch] text-fg-2 lg:col-span-6 lg:col-start-4">
                  {facet.body}
                </p>
                <p className="text-label col-span-12 text-fg-3 uppercase lg:col-span-2 lg:col-start-11 lg:text-right">
                  {facet.where}
                </p>
              </li>
            </Reveal>
          ))}
        </ol>
      </div>
    </Section>
  );
}

/** A ruled strip of figures — the section's own masthead numbers. */
function Figures() {
  return (
    <Reveal className="mt-20 sm:mt-24">
      <dl className="grid grid-cols-1 border-t border-hairline sm:grid-cols-3">
        {practiceData.figures.map((figure, i) => (
          <div
            key={figure.label}
            className={[
              "flex items-baseline justify-between gap-5 border-hairline py-5",
              "sm:flex-col sm:items-start sm:gap-3 sm:py-7",
              i > 0 ? "border-t sm:border-t-0 sm:border-l sm:pl-8" : "",
            ].join(" ")}
          >
            <dd className="font-display text-[clamp(2.25rem,4.6vw,3.5rem)] leading-none text-fg">
              {figure.value}
            </dd>
            <dt className="text-label text-right text-fg-3 uppercase sm:max-w-[16ch] sm:text-left">
              {figure.label}
            </dt>
          </div>
        ))}
      </dl>
    </Reveal>
  );
}
