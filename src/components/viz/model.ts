// ─────────────────────────────────────────────────────────────
//  DERIVATION LAYER
//  Turns src/data/portfolio.ts into a resolution-independent model
//  expressed in TIME FRACTIONS (0 = first month shipped, 1 = now).
//  The renderer only maps fractions → pixels. No geometry is authored
//  by hand: lane order, stroke weight and spans all fall out of data.
// ─────────────────────────────────────────────────────────────

import { domains, roles, threads, type DomainId } from "@/data/portfolio";

const toIndex = (ym: string) => {
  const [y, m] = ym.split("-").map(Number);
  return y * 12 + (m - 1);
};
const yearOf = (ym: string) => Number(ym.slice(0, 4));

function nowYm(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

export type Band = {
  id: string;
  company: string;
  title: string;
  senior: boolean;
  period: string; // "2022–24"
  f0: number;
  f1: number;
  current: boolean;
};

export type Span = { f0: number; f1: number };

export type Lane = {
  id: string;
  label: string;
  domain: DomainId;
  colour: string;
  months: number;
  weight: number; // 0..1, derived from months shipped
  firstYear: number;
  active: boolean; // still shipping today
  spans: Span[];
  gaps: Span[];
  f0: number; // first mark
  aria: string;
};

export type Model = {
  first: string;
  now: string;
  months: number;
  years: { label: string; f: number }[];
  bands: Band[];
  lanes: Lane[];
  totals: { years: number; roles: number; threads: number };
};

export function buildModel(): Model {
  const now = nowYm();
  const sorted = [...roles].sort((a, b) => toIndex(a.start) - toIndex(b.start));
  const t0 = toIndex(sorted[0].start);
  const t1 = toIndex(now);
  const span = Math.max(1, t1 - t0);
  const f = (ym: string) => (toIndex(ym) - t0) / span;

  // Bands tile the axis edge to edge: a role's band runs until the next begins.
  const bands: Band[] = sorted.map((r, i) => {
    const next = sorted[i + 1];
    const endYm = next ? next.start : (r.end ?? now);
    const y0 = yearOf(r.start);
    const y1 = r.end ? yearOf(r.end) : null;
    return {
      id: r.id,
      company: r.company,
      title: r.title,
      senior: r.senior,
      period: y1
        ? y1 === y0
          ? `${y0}`
          : `${y0}–${String(y1).slice(2)}`
        : `${y0}–NOW`,
      f0: f(r.start),
      f1: f(endYm),
      current: r.end === null,
    };
  });

  const bandOf = new Map(bands.map((b) => [b.id, b]));
  const indexOf = new Map(sorted.map((r, i) => [r.id, i]));

  type Raw = Omit<Lane, "weight">;
  const raw: Raw[] = threads.map((th) => {
    const own = [...th.roles]
      .filter((id) => indexOf.has(id))
      .sort((a, b) => indexOf.get(a)! - indexOf.get(b)!);

    // merge role-index-adjacent appearances into continuous spans
    const spans: Span[] = [];
    for (const id of own) {
      const b = bandOf.get(id)!;
      const prev = spans[spans.length - 1];
      const prevId = own[own.indexOf(id) - 1];
      const adjacent =
        prev && prevId && indexOf.get(id)! - indexOf.get(prevId)! === 1;
      if (adjacent) prev.f1 = b.f1;
      else spans.push({ f0: b.f0, f1: b.f1 });
    }

    const gaps: Span[] = spans
      .slice(0, -1)
      .map((s, i) => ({ f0: s.f1, f1: spans[i + 1].f0 }));

    // Months are counted from the real role dates, not the tiled band —
    // a thread must never claim a month that wasn't worked.
    const months = own.reduce((sum, id) => {
      const r = sorted[indexOf.get(id)!];
      return sum + (toIndex(r.end ?? now) - toIndex(r.start));
    }, 0);

    const firstRole = sorted[indexOf.get(own[0])!];
    const active = own.includes(sorted[sorted.length - 1].id);

    const where = own
      .map((id) => {
        const b = bandOf.get(id)!;
        return `${b.company} ${b.period}`;
      })
      .join(", ");

    return {
      id: th.id,
      label: th.label,
      domain: th.domain,
      colour: domains[th.domain].colour,
      months: Math.round(months),
      firstYear: yearOf(firstRole.start),
      active,
      spans,
      gaps,
      f0: spans[0].f0,
      aria: `${th.label}. ${domains[th.domain].label}. ${Math.round(
        months,
      )} months shipped at ${where}.`,
    };
  });

  // Lane order: entry order along the axis, then thicker first.
  // Produces a diagonal cascade — a property of the career, not a decision.
  raw.sort((a, b) => a.f0 - b.f0 || b.months - a.months);

  const lo = Math.min(...raw.map((r) => r.months));
  const hi = Math.max(...raw.map((r) => r.months));
  const lanes: Lane[] = raw.map((r) => ({
    ...r,
    weight: hi === lo ? 1 : (r.months - lo) / (hi - lo),
  }));

  // Year ticks at every January inside the window, plus both endpoints.
  const years: { label: string; f: number }[] = [];
  for (let y = yearOf(sorted[0].start); y <= yearOf(now); y++) {
    const at = f(`${y}-01`);
    if (at > 0.012 && at < 0.988) years.push({ label: String(y), f: at });
  }

  return {
    first: sorted[0].start,
    now,
    months: span,
    years,
    bands,
    lanes,
    totals: {
      years: Math.round(span / 12),
      roles: sorted.length,
      threads: lanes.length,
    },
  };
}
