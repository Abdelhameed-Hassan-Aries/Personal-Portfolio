/**
 * A display line, measured off the real DOM type.
 *
 * Everything is in CSS pixels relative to the top-left of the canvas
 * container, which lets the WebGL scene reproduce the headline at
 * exactly the position and size the browser laid it out at — so the
 * handoff from DOM type to in-scene type is invisible.
 */
export type LineMetric = {
  text: string;
  italic: boolean;
  /** Left edge of the text run. */
  x: number;
  /** Baseline of the line. */
  baseline: number;
  fontSize: number;
  /** Advance width of the run. */
  width: number;
  /** Tracking, in em. */
  letterSpacing: number;
};

export type StageMetrics = {
  lines: LineMetric[];
  width: number;
  height: number;
};

export const SERIF_REGULAR = "/fonts/InstrumentSerif-Regular.ttf";
export const SERIF_ITALIC = "/fonts/InstrumentSerif-Italic.ttf";
