"use client";

// ─────────────────────────────────────────────────────────────
//  THREADS ACROSS TIME
//  Horizontal axis = months, Oct 2020 → now. One lane per technology.
//  A lane is solid where it was actually shipped and dotted where it
//  wasn't. Stroke width = months shipped. Colour = domain. Lane order
//  = order of first shipping. Every mark is a measurement.
//  Below 700px the whole system transposes: time runs downward.
// ─────────────────────────────────────────────────────────────

import { useEffect, useMemo, useRef, useState } from "react";
import { buildModel, type Lane } from "./model";

type Props = { t: number; reduced: boolean };

const MONTHS = [
  "JAN",
  "FEB",
  "MAR",
  "APR",
  "MAY",
  "JUN",
  "JUL",
  "AUG",
  "SEP",
  "OCT",
  "NOV",
  "DEC",
];

export default function ThreadDiagram({ t, reduced }: Props) {
  const model = useMemo(() => buildModel(), []);
  const boxRef = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState({ w: 0, h: 0 });
  const [hot, setHot] = useState<string | null>(null);

  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => {
      const r = e.contentRect;
      setBox({ w: Math.round(r.width), h: Math.round(r.height) });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const { w, h } = box;
  const vertical = w > 0 && w < 700;

  const geo = useMemo(() => {
    const n = model.lanes.length;
    if (vertical) {
      const padL = 100,
        padR = 16,
        padT = 122,
        padB = 28;
      const pw = Math.max(80, w - padL - padR);
      const ph = Math.max(120, h - padT - padB);
      return {
        vertical: true,
        stagger: false,
        topExtent: 0,
        padL,
        padT,
        pw,
        ph,
        laneSize: pw / n,
        lane: (i: number) => padL + (pw / n) * (i + 0.5),
        along: (f: number) => padT + f * ph,
        stroke: (k: number) => 2 + k * 5,
        pt: (f: number, i: number): [number, number] => [
          padL + (pw / n) * (i + 0.5),
          padT + f * ph,
        ],
      };
    }
    const padL = w < 1040 ? 132 : 168,
      padR = 62,
      padB = 34;
    const pw = Math.max(120, w - padL - padR);
    // If any role band is too narrow for its own name, stagger the headers
    // onto two rows rather than let them collide.
    const stagger = model.bands.some(
      (b) =>
        b.company.length * 6.7 + (b.senior ? 22 : 12) > (b.f1 - b.f0) * pw,
    );
    const padT = stagger ? 100 : 66;
    const ph = Math.max(120, h - padT - padB);
    return {
      vertical: false,
      stagger,
      topExtent: stagger ? 96 : 46,
      padL,
      padT,
      pw,
      ph,
      laneSize: ph / n,
      lane: (i: number) => padT + (ph / n) * (i + 0.5),
      along: (f: number) => padL + f * pw,
      stroke: (k: number) => 2.5 + k * 6.5,
      pt: (f: number, i: number): [number, number] => [
        padL + f * pw,
        padT + (ph / n) * (i + 0.5),
      ],
    };
  }, [model.bands, model.lanes.length, vertical, w, h]);

  if (w === 0) return <div ref={boxRef} className="h-full w-full" />;

  const clipRect = geo.vertical
    ? { x: 0, y: geo.padT, width: w, height: geo.ph * t + 0.5 }
    : { x: 0, y: 0, width: geo.padL + geo.pw * t + 0.5, height: h };

  const shown = (f: number) => t + 0.004 >= f;
  const ease = reduced ? "none" : "opacity 420ms cubic-bezier(.22,.61,.36,1)";

  // playhead readout — the month the sweep is currently on
  const [y0, m0] = model.first.split("-").map(Number);
  const cursor = y0 * 12 + (m0 - 1) + Math.round(t * model.months);
  const playLabel = `${MONTHS[cursor % 12]} ${Math.floor(cursor / 12)}`;

  const hotLane = model.lanes.find((l) => l.id === hot) ?? null;

  return (
    <div ref={boxRef} className="relative h-full w-full">
      {/* readout — reserved row, so nothing shifts on hover */}
      <div
        aria-live="polite"
        className="pointer-events-none absolute inset-x-0 top-0 z-10 flex h-4 items-center gap-3 overflow-hidden"
      >
        {hotLane ? (
          <>
            <span
              className="inline-block h-[7px] w-[7px] shrink-0"
              style={{ background: hotLane.colour }}
            />
            <span className="tag !text-mark truncate">
              {hotLane.label}
              <span className="mx-2 text-mark-3">/</span>
              <span className="tnum">{hotLane.months}</span> MO
              <span className="mx-2 text-mark-3">/</span>
              <span className="text-mark-2">{whereOf(hotLane, model)}</span>
            </span>
          </>
        ) : (
          <span className="tag !text-mark-3">Select a thread</span>
        )}
      </div>

      <svg
        width={w}
        height={h}
        viewBox={`0 0 ${w} ${h}`}
        className="block overflow-visible"
        aria-label={`Threads across time: ${model.totals.threads} technologies over ${model.totals.years} years and ${model.totals.roles} roles. Horizontal position is time; each thread is solid in the roles where it shipped.`}
      >
        <defs>
          <clipPath id="ah-reveal">
            <rect {...clipRect} />
          </clipPath>
        </defs>

        {/* ── frame: role bands + year rules + axis ── */}
        <g clipPath="url(#ah-reveal)">
          {/* the only filled region is the present — the role still running */}
          {model.bands.map((b) =>
            b.current ? (
              <rect
                key={b.id}
                {...(geo.vertical
                  ? {
                      x: geo.padL - 8,
                      y: geo.along(b.f0),
                      width: geo.pw + 16,
                      height: geo.along(b.f1) - geo.along(b.f0),
                    }
                  : {
                      x: geo.along(b.f0),
                      y: geo.padT - geo.topExtent,
                      width: geo.along(b.f1) - geo.along(b.f0),
                      height: geo.ph + geo.topExtent,
                    })}
                fill="rgba(242,169,59,0.045)"
              />
            ) : null,
          )}

          {model.bands.map((b, i) => {
            const [ax, ay] = geo.pt(b.f0, 0);
            const up = geo.stagger ? (i % 2 === 1 ? 96 : 50) : 46;
            return (
              <line
                key={`d${b.id}`}
                x1={geo.vertical ? geo.padL - 8 : ax}
                y1={geo.vertical ? ay : geo.padT - up}
                x2={geo.vertical ? geo.padL + geo.pw + 8 : ax}
                y2={geo.vertical ? ay : geo.padT + geo.ph}
                stroke="rgba(244,241,234,0.13)"
                strokeWidth={1}
              />
            );
          })}

          {model.years.map((y) => {
            const a = geo.along(y.f);
            return (
              <line
                key={y.label}
                x1={geo.vertical ? geo.padL - 8 : a}
                y1={geo.vertical ? a : geo.padT}
                x2={geo.vertical ? geo.padL + geo.pw + 8 : a}
                y2={geo.vertical ? a : geo.padT + geo.ph}
                stroke="rgba(244,241,234,0.05)"
                strokeWidth={1}
                strokeDasharray="2 5"
              />
            );
          })}

          {!geo.vertical && (
            <line
              x1={geo.padL}
              y1={geo.padT + geo.ph + 12}
              x2={geo.padL + geo.pw}
              y2={geo.padT + geo.ph + 12}
              stroke="rgba(244,241,234,0.22)"
              strokeWidth={1}
            />
          )}
        </g>

        {/* ── band labels ── */}
        {model.bands.map((b, i) => {
          const on = shown(b.f0);
          const [ax, ay] = geo.pt(b.f0, 0);
          const x = geo.vertical ? 0 : ax + 9;
          const y = geo.vertical
            ? ay + 17
            : geo.padT - (geo.stagger ? (i % 2 === 1 ? 80 : 34) : 30);
          return (
            <g
              key={`l${b.id}`}
              style={{ opacity: on ? 1 : 0, transition: ease }}
            >
              {b.senior && (
                <rect
                  x={x}
                  y={y - 8}
                  width={5}
                  height={5}
                  fill={b.current ? "#F2A93B" : "rgba(244,241,234,0.6)"}
                />
              )}
              <text
                x={x + (b.senior ? 10 : 0)}
                y={y}
                fill={b.current ? "#F4F1EA" : "rgba(244,241,234,0.74)"}
                fontSize={11}
                fontWeight={600}
                letterSpacing="0.075em"
                style={{ fontFamily: "var(--font-sans)" }}
              >
                {b.company.toUpperCase()}
              </text>
              <text
                x={x}
                y={y + 15}
                fill="rgba(244,241,234,0.42)"
                fontSize={9.5}
                letterSpacing="0.1em"
                style={{ fontFamily: "var(--font-mono)" }}
              >
                {b.period}
              </text>
            </g>
          );
        })}

        {/* ── column header for the months-shipped readout ── */}
        {!geo.vertical && (
          <text
            x={geo.padL + geo.pw + 26}
            y={geo.padT - 15}
            fill="rgba(244,241,234,0.34)"
            fontSize={9}
            letterSpacing="0.12em"
            style={{ fontFamily: "var(--font-mono)" }}
          >
            MO
          </text>
        )}

        {/* ── year axis labels (horizontal only) ── */}
        {!geo.vertical &&
          model.years.map((y) => (
            <g
              key={`y${y.label}`}
              style={{ opacity: shown(y.f) ? 1 : 0, transition: ease }}
            >
              <line
                x1={geo.along(y.f)}
                y1={geo.padT + geo.ph + 12}
                x2={geo.along(y.f)}
                y2={geo.padT + geo.ph + 17}
                stroke="rgba(244,241,234,0.3)"
                strokeWidth={1}
              />
              <text
                x={geo.along(y.f)}
                y={geo.padT + geo.ph + 28}
                fill="rgba(244,241,234,0.4)"
                fontSize={9.5}
                letterSpacing="0.1em"
                textAnchor="middle"
                style={{ fontFamily: "var(--font-mono)" }}
              >
                {y.label}
              </text>
            </g>
          ))}

        {/* ── the threads ── */}
        <g role="list" aria-label="Technology threads">
          {model.lanes.map((lane, i) => {
            const sw = geo.stroke(lane.weight);
            const dim = hot !== null && hot !== lane.id;
            const on = shown(lane.f0);
            const [hx, hy] = geo.pt(0, i);
            const last = lane.spans[lane.spans.length - 1];

            return (
              <g
                key={lane.id}
                role="listitem"
                tabIndex={0}
                aria-label={lane.aria}
                onMouseEnter={() => setHot(lane.id)}
                onMouseLeave={() => setHot(null)}
                onClick={() => setHot((p) => (p === lane.id ? null : lane.id))}
                onFocus={() => setHot(lane.id)}
                onBlur={() => setHot(null)}
                style={{
                  opacity: dim ? 0.16 : 1,
                  transition: reduced ? "none" : "opacity 180ms linear",
                  cursor: "default",
                }}
              >
                {/* hit + focus target across the whole lane */}
                <rect
                  x={geo.vertical ? hx - geo.laneSize / 2 : 0}
                  y={geo.vertical ? geo.padT : hy - geo.laneSize / 2}
                  width={geo.vertical ? geo.laneSize : w}
                  height={geo.vertical ? geo.ph : geo.laneSize}
                  fill={hot === lane.id ? "rgba(244,241,234,0.035)" : "transparent"}
                />

                {/* label */}
                {geo.vertical ? (
                  <text
                    transform={`translate(${hx + 3.5}, ${geo.padT - 12}) rotate(-90)`}
                    fill="rgba(244,241,234,0.9)"
                    fontSize={10}
                    fontWeight={500}
                    letterSpacing="0.02em"
                    style={{
                      fontFamily: "var(--font-sans)",
                      opacity: on ? 1 : 0,
                      transition: ease,
                    }}
                  >
                    {lane.label}
                  </text>
                ) : (
                  <>
                    <text
                      x={geo.padL - 14}
                      y={hy + 3.5}
                      textAnchor="end"
                      fill="rgba(244,241,234,0.9)"
                      fontSize={12}
                      fontWeight={500}
                      style={{
                        fontFamily: "var(--font-sans)",
                        opacity: on ? 1 : 0,
                        transition: ease,
                      }}
                    >
                      {lane.label}
                    </text>
                    <text
                      x={geo.padL + geo.pw + 26}
                      y={hy + 3.5}
                      fill="rgba(244,241,234,0.34)"
                      fontSize={9.5}
                      letterSpacing="0.06em"
                      className="tnum"
                      style={{
                        fontFamily: "var(--font-mono)",
                        opacity: on ? 1 : 0,
                        transition: ease,
                      }}
                    >
                      {lane.months}
                    </text>
                  </>
                )}

                {/* marks — revealed by the time sweep */}
                <g clipPath="url(#ah-reveal)">
                  {/* leader from the label to first shipment */}
                  <line
                    x1={geo.vertical ? hx : geo.padL}
                    y1={geo.vertical ? geo.padT : hy}
                    x2={geo.pt(lane.f0, i)[0]}
                    y2={geo.pt(lane.f0, i)[1]}
                    stroke="rgba(244,241,234,0.17)"
                    strokeWidth={1}
                    strokeDasharray="1 4"
                  />

                  {/* not shipped here — but resumed later */}
                  {lane.gaps.map((g, k) => (
                    <line
                      key={`g${k}`}
                      x1={geo.pt(g.f0, i)[0]}
                      y1={geo.pt(g.f0, i)[1]}
                      x2={geo.pt(g.f1, i)[0]}
                      y2={geo.pt(g.f1, i)[1]}
                      stroke={lane.colour}
                      strokeWidth={1}
                      strokeDasharray="2 4"
                      opacity={0.4}
                    />
                  ))}

                  {/* shipped */}
                  {lane.spans.map((s, k) => (
                    <line
                      key={`s${k}`}
                      x1={geo.pt(s.f0, i)[0]}
                      y1={geo.pt(s.f0, i)[1]}
                      x2={geo.pt(s.f1, i)[0]}
                      y2={geo.pt(s.f1, i)[1]}
                      stroke={lane.colour}
                      strokeWidth={sw}
                      strokeLinecap="butt"
                    />
                  ))}

                  {/* entry tick: the month it first shipped */}
                  <line
                    x1={geo.vertical ? hx - sw / 2 - 4 : geo.pt(lane.f0, i)[0]}
                    y1={geo.vertical ? geo.pt(lane.f0, i)[1] : hy - sw / 2 - 5}
                    x2={geo.vertical ? hx + sw / 2 + 4 : geo.pt(lane.f0, i)[0]}
                    y2={geo.vertical ? geo.pt(lane.f0, i)[1] : hy + sw / 2 + 5}
                    stroke="rgba(244,241,234,0.55)"
                    strokeWidth={1}
                  />

                </g>

                {/* still shipping → arrow head at now (outside the clip,
                    so it lands the moment the sweep reaches today) */}
                {lane.active &&
                  (() => {
                    const [ex, ey] = geo.pt(last.f1, i);
                    const s = Math.max(4, sw * 0.85);
                    const pts = geo.vertical
                      ? `${ex - s},${ey} ${ex + s},${ey} ${ex},${ey + s * 1.7}`
                      : `${ex},${ey - s} ${ex},${ey + s} ${ex + s * 1.7},${ey}`;
                    return (
                      <polygon
                        points={pts}
                        fill={lane.colour}
                        style={{
                          opacity: shown(last.f1) ? 1 : 0,
                          transition: ease,
                        }}
                      />
                    );
                  })()}
              </g>
            );
          })}
        </g>

        {/* ── playhead ── */}
        {t > 0.001 && t < 0.985 && !reduced && (
          <g>
            <line
              x1={geo.vertical ? geo.padL - 8 : geo.along(t)}
              y1={geo.vertical ? geo.along(t) : geo.padT - geo.topExtent}
              x2={geo.vertical ? geo.padL + geo.pw + 8 : geo.along(t)}
              y2={geo.vertical ? geo.along(t) : geo.padT + geo.ph + 12}
              stroke="#F2A93B"
              strokeWidth={1.5}
            />
            <text
              x={geo.vertical ? geo.padL - 12 : geo.along(t) + 7}
              y={geo.vertical ? geo.along(t) - 6 : geo.padT + geo.ph + 28}
              textAnchor={geo.vertical ? "end" : "start"}
              fill="#F2A93B"
              fontSize={9.5}
              letterSpacing="0.12em"
              className="tnum"
              style={{ fontFamily: "var(--font-mono)" }}
            >
              {playLabel}
            </text>
          </g>
        )}
      </svg>
    </div>
  );
}

function whereOf(lane: Lane, model: ReturnType<typeof buildModel>): string {
  return model.bands
    .filter((b) => {
      const a = b.f0 + (b.f1 - b.f0) / 2;
      return lane.spans.some((s) => a > s.f0 && a < s.f1);
    })
    .map((b) => `${b.company} ${b.period}`)
    .join(" · ");
}
