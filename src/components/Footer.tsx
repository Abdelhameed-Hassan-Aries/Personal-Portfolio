import { siteConfig } from "@/data/portfolio";

export default function Footer() {
  return (
    <footer className="shell flex flex-wrap items-center justify-between gap-4 border-t border-rule py-6">
      <p className="tag !text-mark-3">{siteConfig.location}</p>
      <div className="flex gap-6">
        <a
          href={siteConfig.github}
          target="_blank"
          rel="noreferrer"
          className="tag hover:!text-mark"
        >
          GitHub
        </a>
        <a
          href={siteConfig.linkedin}
          target="_blank"
          rel="noreferrer"
          className="tag hover:!text-mark"
        >
          LinkedIn
        </a>
      </div>
    </footer>
  );
}
