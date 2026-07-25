import { ArrowUpRight } from "lucide-react";
import Section from "@/components/ui/Section";
import SectionHead from "@/components/ui/SectionHead";
import TenureChart from "@/components/ui/TenureChart";
import { MaskedLines, Reveal } from "@/components/motion/Reveal";
import { experienceData } from "@/data/portfolio";

export default function Experience() {
  return (
    <Section id="experience">
      <SectionHead
        id="experience"
        index={experienceData.index}
        kicker={experienceData.kicker}
        title={experienceData.title}
        meta="Five roles"
      />

      <TenureChart />

      <div className="mt-24 sm:mt-28">
        {experienceData.roles.map((role) => (
          <article
            key={role.company}
            className="group grid grid-cols-12 gap-x-6 gap-y-7 border-t border-hairline py-12 last:border-b sm:py-14 lg:gap-x-10 lg:py-16"
          >
            {/* ── When ─────────────────────────────────────── */}
            <Reveal
              className="col-span-12 sm:col-span-3 lg:col-span-2"
              distance={10}
            >
              <p className="text-label tabular text-fg-2 uppercase">
                {role.from}
              </p>
              <p className="text-label tabular mt-1.5 text-fg-3 uppercase">
                — {role.to}
              </p>
            </Reveal>

            {/* ── Who ──────────────────────────────────────── */}
            <Reveal
              className="col-span-12 sm:col-span-9 lg:col-span-3"
              distance={10}
              delay={0.06}
            >
              <h3 className="font-display text-sub text-fg">
                {role.role}
              </h3>
              <a
                href={role.companyUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="link-quiet text-note mt-3 inline-flex items-center gap-1.5 text-fg-2 hover:text-fg"
              >
                {role.company}
                <ArrowUpRight
                  aria-hidden="true"
                  className="size-3.5"
                  strokeWidth={1.5}
                />
                <span className="sr-only">(opens in a new tab)</span>
              </a>
              <p className="text-label mt-3 text-fg-3 uppercase">
                {role.location}
              </p>
            </Reveal>

            {/* ── What ─────────────────────────────────────── */}
            <div className="col-span-12 lg:col-span-6 lg:col-start-7">
              <MaskedLines
                as="p"
                lines={[role.note]}
                className="font-display text-[clamp(1.1875rem,1.75vw,1.5rem)] leading-[1.24] tracking-[-0.012em] text-fg italic"
              />
              <Reveal delay={0.12}>
                <p className="text-copy mt-5 max-w-[62ch] text-fg-2">
                  {role.description}
                </p>
                <ul className="mt-7 flex flex-wrap items-center gap-x-2.5 gap-y-2">
                  {role.tech.map((item, i) => (
                    <li
                      key={item}
                      className="text-label flex items-center gap-2.5 text-fg-3 uppercase"
                    >
                      {i > 0 && (
                        <span aria-hidden="true" className="text-hairline-loud">
                          /
                        </span>
                      )}
                      {item}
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
