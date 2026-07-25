import { MaskedLines, Reveal } from "@/components/motion/Reveal";

type SectionHeadProps = {
  /** Section id; the heading takes `${id}-title` for aria-labelledby. */
  id: string;
  index: string;
  kicker: string;
  title: readonly string[];
  /** Short right-hand note on the department rule. */
  meta?: string;
  standfirst?: string;
};

/**
 * The section opener, used identically five times: a numbered department
 * rule, then the serif title flush to the same left margin as everything
 * else on the page, then — offset deliberately to the right — the
 * standfirst. The consistency of this one device is what makes the page
 * read as a single publication rather than five screens.
 */
export default function SectionHead({
  id,
  index,
  kicker,
  title,
  meta,
  standfirst,
}: SectionHeadProps) {
  return (
    <header className="pt-10 sm:pt-14">
      <Reveal distance={10}>
        <div className="flex items-baseline justify-between gap-6 border-b border-hairline pb-5">
          <span className="flex items-baseline gap-4">
            <span className="text-label tabular text-fg-3">{index}</span>
            <span className="text-label text-fg-2 uppercase">{kicker}</span>
          </span>
          {meta && (
            <span className="text-label text-fg-3 uppercase">{meta}</span>
          )}
        </div>
      </Reveal>

      <MaskedLines
        as="h2"
        id={`${id}-title`}
        lines={title}
        className="font-display optical text-title mt-10 text-fg sm:mt-12"
      />

      {standfirst && (
        <Reveal delay={0.15} className="mt-10 sm:mt-12">
          <div className="grid grid-cols-12">
            <p className="text-lede col-span-12 max-w-[54ch] text-fg-2 md:col-span-8 md:col-start-5 lg:col-span-6 lg:col-start-7">
              {standfirst}
            </p>
          </div>
        </Reveal>
      )}
    </header>
  );
}
