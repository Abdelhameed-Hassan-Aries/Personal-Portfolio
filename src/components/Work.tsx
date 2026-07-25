import { roles, work } from "@/data/portfolio";
import { buildModel } from "./viz/model";

const model = buildModel();

const rows = work.map((w, i) => {
  const role = roles.find((r) => r.id === w.roleId)!;
  const band = model.bands.find((b) => b.id === w.roleId)!;
  return { n: String(i + 1).padStart(2, "0"), role, band, line: w.line };
});

export default function Work() {
  return (
    <section id="work" aria-labelledby="work-h" className="shell py-16 md:py-24">
      <div className="flex items-baseline justify-between gap-6 border-t border-rule pt-4">
        <h2
          id="work-h"
          className="text-[1.6rem] leading-none font-semibold tracking-[-0.02em] sm:text-[2rem]"
        >
          Selected Work
        </h2>
      </div>

      <ol className="mt-8 md:mt-12">
        {rows.map((r) => (
          <li
            key={r.role.id}
            className="grid gap-3 border-b border-rule py-6 md:grid-cols-[3rem_12rem_minmax(0,44rem)] md:gap-10 md:py-8"
          >
            <span className="tag !text-mark-3 tnum">{r.n}</span>
            <div>
              <p className="text-[1.0625rem] leading-tight font-semibold tracking-[-0.01em]">
                {r.role.company}
              </p>
              <p className="tag mt-1.5 !text-mark-3 tnum">{r.band.period}</p>
            </div>
            <div>
              <p className="tag !text-commerce">{r.role.title}</p>
              <p className="mt-2 max-w-[54ch] text-[0.9375rem] leading-[1.55] text-mark-2 sm:text-base">
                {r.line}
              </p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
