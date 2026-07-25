import { ArrowUp } from "lucide-react";
import { colophonData, navItems, siteConfig } from "@/data/portfolio";

export default function Colophon() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-hairline">
      <div className="shell grid grid-cols-12 gap-x-6 gap-y-14 pt-16 pb-14 sm:pt-20 lg:gap-x-10">
        <div className="col-span-12 flex flex-col gap-4 sm:col-span-6 lg:col-span-4">
          <p className="font-display text-sub text-fg">{siteConfig.name}</p>
          <p className="text-note text-fg-3">
            {siteConfig.title}
            <br />
            {siteConfig.location} / {siteConfig.availability}
          </p>
        </div>

        <nav
          aria-label="Sections"
          className="col-span-6 sm:col-span-3 lg:col-span-2 lg:col-start-6"
        >
          <p className="text-label text-fg-3 uppercase">Index</p>
          <ul className="mt-4 flex flex-col gap-2.5">
            {navItems.map((item) => (
              <li key={item.id}>
                <a
                  href={`#${item.id}`}
                  className="link-quiet text-note text-fg-2 hover:text-fg"
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="col-span-6 sm:col-span-3 lg:col-span-2">
          <p className="text-label text-fg-3 uppercase">Elsewhere</p>
          <ul className="mt-4 flex flex-col gap-2.5">
            <li>
              <a
                href={`mailto:${siteConfig.email}`}
                className="link-quiet text-note text-fg-2 hover:text-fg"
              >
                Email
              </a>
            </li>
            <li>
              <a
                href={siteConfig.github}
                target="_blank"
                rel="noopener noreferrer"
                className="link-quiet text-note text-fg-2 hover:text-fg"
              >
                GitHub
              </a>
            </li>
            <li>
              <a
                href={siteConfig.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="link-quiet text-note text-fg-2 hover:text-fg"
              >
                LinkedIn
              </a>
            </li>
          </ul>
        </div>

        <div className="col-span-12 lg:col-span-2 lg:col-start-11 lg:justify-self-end">
          <a
            href="#top"
            className="text-label group inline-flex items-center gap-2.5 rounded-full border border-hairline px-5 py-3 text-fg-2 uppercase transition-colors duration-500 hover:border-fg-3 hover:text-fg"
          >
            Back to top
            <ArrowUp
              aria-hidden="true"
              className="size-3.5 transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-translate-y-0.5"
              strokeWidth={1.5}
            />
          </a>
        </div>
      </div>

      {/* Colophon proper — how the thing was made. */}
      <div className="shell flex flex-col gap-4 border-t border-hairline py-8 sm:flex-row sm:items-baseline sm:justify-between sm:gap-10">
        <p className="text-note max-w-[68ch] text-fg-3">{colophonData.note}</p>
        <p className="text-label tabular shrink-0 text-fg-3 uppercase">
          © {year}
        </p>
      </div>
    </footer>
  );
}
