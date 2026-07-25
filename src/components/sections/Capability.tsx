import Section from "@/components/ui/Section";
import SectionHead from "@/components/ui/SectionHead";
import { MaskedLines, Reveal } from "@/components/motion/Reveal";
import { capabilityData } from "@/data/portfolio";

export default function Capability() {
  return (
    <Section id="capability">
      <SectionHead
        id="capability"
        index={capabilityData.index}
        kicker={capabilityData.kicker}
        title={capabilityData.title}
        meta="Four areas"
        standfirst={capabilityData.standfirst}
      />

      {/* A 2 × 2 spread. Four claims, each with its evidence and, last,
          the tools — set as a credit line rather than a badge wall. */}
      <div className="mt-24 border-b border-hairline sm:mt-32">
        <div className="grid grid-cols-1 lg:grid-cols-2">
          {capabilityData.areas.map((area, i) => (
            <div
              key={area.name}
              className={[
                "flex flex-col border-t border-hairline py-12 sm:py-14",
                i % 2 === 0 ? "lg:pr-14 xl:pr-20" : "lg:border-l lg:pl-14 xl:pl-20",
              ].join(" ")}
            >
              <Reveal distance={10}>
                <div className="flex items-baseline gap-4">
                  <span className="text-label tabular text-fg-4">
                    {area.n}
                  </span>
                  <h3 className="font-display text-sub text-fg">{area.name}</h3>
                </div>
              </Reveal>

              <MaskedLines
                as="p"
                lines={[area.claim]}
                className="font-display mt-7 max-w-[26ch] text-[clamp(1.375rem,2.2vw,1.875rem)] leading-[1.22] tracking-[-0.014em] text-fg"
              />

              <Reveal delay={0.12} className="mt-8">
                <p className="text-label text-fg-3 uppercase">Evidence</p>
                <p className="text-copy mt-2.5 max-w-[52ch] text-fg-2">
                  {area.evidence}
                </p>
              </Reveal>

              <Reveal delay={0.18} className="mt-auto pt-9">
                <p className="text-label text-fg-3 uppercase">Stack</p>
                <p className="text-note mt-2.5 text-fg-3">
                  {area.stack.map((item, index) => (
                    <span key={item}>
                      {index > 0 && (
                        <span
                          aria-hidden="true"
                          className="text-hairline-loud"
                        >
                          {" / "}
                        </span>
                      )}
                      {item}
                    </span>
                  ))}
                </p>
              </Reveal>
            </div>
          ))}
        </div>
      </div>
    </Section>
  );
}
