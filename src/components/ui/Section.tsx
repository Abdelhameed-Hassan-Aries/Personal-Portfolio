type SectionProps = {
  id: string;
  children: React.ReactNode;
  /** Removes the top hairline where the section supplies its own. */
  bare?: boolean;
  className?: string;
};

/**
 * A section of the publication. The top border is the full-bleed rule
 * that separates one piece from the next; everything inside sits on the
 * shared shell grid.
 */
export default function Section({
  id,
  children,
  bare = false,
  className = "",
}: SectionProps) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className={[
        "relative scroll-mt-24",
        bare ? "" : "border-t border-hairline",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <div className="shell pt-4 pb-28 sm:pb-36 lg:pb-44">{children}</div>
    </section>
  );
}
