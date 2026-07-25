"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useScroll } from "framer-motion";
import { EASE_EDITORIAL } from "@/lib/motion";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { lockScroll, unlockScroll } from "@/lib/scrollLock";
import { navItems, siteConfig } from "@/data/portfolio";

export default function Masthead() {
  const reduced = usePrefersReducedMotion();
  const { scrollYProgress } = useScroll();
  const [settled, setSettled] = useState(false);
  const [active, setActive] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const closeButton = useRef<HTMLButtonElement>(null);
  const overlay = useRef<HTMLDivElement>(null);
  const opener = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onScroll = () => setSettled(window.scrollY > 48);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const sections = navItems
      .map((item) => document.getElementById(item.id))
      .filter((node): node is HTMLElement => Boolean(node));
    if (!sections.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.id);
        else if (window.scrollY < window.innerHeight * 0.6) setActive(null);
      },
      { rootMargin: "-42% 0px -52% 0px" },
    );
    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  /* While the index overlay is up it owns the keyboard: Escape closes it,
     Tab cycles inside it, and focus returns to the button that opened it. */
  useEffect(() => {
    if (!open) return;
    const trigger = opener.current;
    lockScroll();
    closeButton.current?.focus();

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        return;
      }
      if (event.key !== "Tab") return;

      const focusable = overlay.current?.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled])',
      );
      if (!focusable?.length) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const current = document.activeElement;

      if (event.shiftKey && (current === first || !overlay.current?.contains(current))) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && current === last) {
        event.preventDefault();
        first.focus();
      }
    };

    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      unlockScroll();
      trigger?.focus();
    };
  }, [open]);

  return (
    <>
      <header
        className="fixed inset-x-0 top-0 z-50 transition-colors duration-700"
        style={{
          backgroundColor: settled ? "rgba(12,13,16,0.94)" : "transparent",
        }}
      >
        {!reduced && (
          <motion.div
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-px origin-left bg-accent"
            style={{ scaleX: scrollYProgress }}
          />
        )}

        <div
          className="shell flex h-18 items-center justify-between gap-6 transition-colors duration-700"
          style={{
            borderBottom: `1px solid ${
              settled ? "rgba(255,255,255,0.09)" : "transparent"
            }`,
          }}
        >
          <a
            href="#top"
            className="font-display text-[1.0625rem] leading-none tracking-[-0.01em] text-fg"
          >
            {siteConfig.name}
          </a>

          <nav aria-label="Sections" className="hidden lg:block">
            <ul className="flex items-center gap-8">
              {navItems.map((item) => {
                const current = active === item.id;
                return (
                  <li key={item.id}>
                    <a
                      href={`#${item.id}`}
                      aria-current={current ? "true" : undefined}
                      className={`text-label group relative inline-flex items-center gap-2 uppercase transition-colors duration-500 ${
                        current ? "text-fg" : "text-fg-3 hover:text-fg"
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className={`tabular transition-colors duration-500 ${
                          current ? "text-accent" : "text-fg-4"
                        }`}
                      >
                        {item.index}
                      </span>
                      {item.label}
                    </a>
                  </li>
                );
              })}
            </ul>
          </nav>

          <button
            ref={opener}
            type="button"
            onClick={() => setOpen(true)}
            className="text-label inline-flex items-center gap-2.5 text-fg-2 uppercase transition-colors duration-500 hover:text-fg lg:hidden"
            aria-expanded={open}
          >
            Index
            <span aria-hidden="true" className="flex flex-col gap-[3px]">
              <span className="block h-px w-4 bg-current" />
              <span className="block h-px w-4 bg-current" />
            </span>
          </button>
        </div>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            ref={overlay}
            role="dialog"
            aria-modal="true"
            aria-label="Section index"
            className="fixed inset-0 z-60 bg-ink lg:hidden"
            initial={reduced ? undefined : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={reduced ? undefined : { opacity: 0 }}
            transition={{ duration: 0.5, ease: EASE_EDITORIAL }}
          >
            <div className="shell flex h-full flex-col">
              <div className="flex h-18 items-center justify-between border-b border-hairline">
                <span className="text-label text-fg-3 uppercase">Index</span>
                <button
                  ref={closeButton}
                  type="button"
                  onClick={() => setOpen(false)}
                  className="text-label inline-flex items-center gap-2.5 text-fg uppercase"
                >
                  Close
                  <span aria-hidden="true" className="relative block size-4">
                    <span className="absolute top-1/2 left-0 block h-px w-4 rotate-45 bg-current" />
                    <span className="absolute top-1/2 left-0 block h-px w-4 -rotate-45 bg-current" />
                  </span>
                </button>
              </div>

              <nav aria-label="Sections" className="flex flex-1 items-center">
                <ul className="w-full">
                  {navItems.map((item, i) => (
                    <motion.li
                      key={item.id}
                      initial={reduced ? undefined : { opacity: 0, y: 14 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{
                        duration: 0.7,
                        delay: 0.08 + i * 0.05,
                        ease: EASE_EDITORIAL,
                      }}
                      className="border-b border-hairline"
                    >
                      <a
                        href={`#${item.id}`}
                        onClick={() => setOpen(false)}
                        className="flex items-baseline gap-5 py-5"
                      >
                        <span className="text-label tabular text-fg-4">
                          {item.index}
                        </span>
                        <span className="font-display text-[clamp(1.75rem,8vw,2.5rem)] leading-none tracking-[-0.02em] text-fg">
                          {item.label}
                        </span>
                      </a>
                    </motion.li>
                  ))}
                </ul>
              </nav>

              <div className="flex flex-col gap-1.5 pb-10">
                <span className="text-label text-fg-3 uppercase">Email</span>
                <a
                  href={`mailto:${siteConfig.email}`}
                  className="text-note break-all text-fg-2"
                >
                  {siteConfig.email}
                </a>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
