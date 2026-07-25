import Section from "@/components/ui/Section";
import SectionHead from "@/components/ui/SectionHead";
import DomainIcon from "@/components/ui/DomainIcon";
import { MaskedLines, Reveal } from "@/components/motion/Reveal";
import { highlightsData } from "@/data/portfolio";

export default function Highlights() {
  return (
    <Section id="highlights">
      <SectionHead
        id="highlights"
        index={highlightsData.index}
        kicker={highlightsData.kicker}
        title={highlightsData.title}
        meta="Five domains"
        standfirst={highlightsData.standfirst}
      />

      <div className="mt-20 sm:mt-24">
        {highlightsData.domains.map((domain) => (
          <article
            key={domain.id}
            className="group grid grid-cols-12 gap-x-6 gap-y-8 border-t border-hairline py-12 last:border-b sm:py-14 lg:gap-x-10 lg:py-16"
          >
            {/* ── Folio ────────────────────────────────────── */}
            <Reveal className="col-span-2 sm:col-span-1" distance={10}>
              <span
                aria-hidden="true"
                className="font-display block text-[clamp(2rem,3.6vw,3rem)] leading-[0.8] text-fg-4 transition-colors duration-700 group-hover:text-fg-2"
              >
                {domain.n}
              </span>
              <DomainIcon
                name={domain.icon}
                className="mt-6 size-7 text-fg-3 transition-colors duration-700 group-hover:text-accent"
              />
            </Reveal>

            {/* ── Identity ─────────────────────────────────── */}
            <Reveal
              className="col-span-10 sm:col-span-11 lg:col-span-3"
              distance={10}
              delay={0.06}
            >
              <h3 className="font-display text-sub text-fg">{domain.label}</h3>
              <p className="text-label mt-4 flex flex-wrap items-center gap-x-2 text-fg-3 uppercase">
                {domain.company}
                <span aria-hidden="true" className="text-fg-4">
                  /
                </span>
                <span className="tabular">{domain.period}</span>
              </p>
            </Reveal>

            {/* ── Substance ────────────────────────────────── */}
            <div className="col-span-12 lg:col-span-8">
              <MaskedLines
                as="p"
                lines={[domain.lede]}
                className="font-display text-[clamp(1.375rem,2.4vw,2rem)] leading-[1.22] tracking-[-0.014em] text-fg"
              />

              <Reveal delay={0.14}>
                <ul className="mt-8 flex flex-col">
                  {domain.points.map((point) => (
                    <li
                      key={point}
                      className="text-copy flex gap-4 border-t border-hairline-soft py-3.5 text-fg-2 first:border-t-0 first:pt-0"
                    >
                      <span
                        aria-hidden="true"
                        className="mt-[0.72em] h-px w-4 shrink-0 bg-fg-4"
                      />
                      <span className="max-w-[64ch]">{point}</span>
                    </li>
                  ))}
                </ul>
              </Reveal>
            </div>
          </article>
        ))}
      </div>
    </Section>
  );
}
