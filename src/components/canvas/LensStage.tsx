"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import CanvasBoundary from "./CanvasBoundary";
import type { StageMetrics } from "./types";
import type { Tier } from "./LensScene";

const LensScene = dynamic(() => import("./LensScene"), { ssr: false });

type LensStageProps = {
  metrics: StageMetrics | null;
  tier: Tier;
  reduced: boolean;
  ready: boolean;
  onReady: () => void;
  onLost: () => void;
};

/**
 * Hosts the WebGL canvas over the hero.
 *
 * The scene is code-split and never mounts until measurements exist, is
 * paused whenever it scrolls out of view or the tab is hidden, and is
 * marked aria-hidden — the headline it renders is mirrored by the real
 * <h1> in the DOM.
 */
export default function LensStage({
  metrics,
  tier,
  reduced,
  ready,
  onReady,
  onLost,
}: LensStageProps) {
  const host = useRef<HTMLDivElement>(null);
  const [offscreen, setOffscreen] = useState(false);
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    const node = host.current;
    if (!node) return;

    const io = new IntersectionObserver(
      ([entry]) => setOffscreen(!entry.isIntersecting),
      { rootMargin: "10% 0px 10% 0px" },
    );
    io.observe(node);

    const onVisibility = () => setHidden(document.hidden);
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return (
    <div
      ref={host}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-10 transition-opacity duration-[300ms] ease-linear"
      style={{ opacity: ready ? 1 : 0 }}
    >
      {metrics && (
        <CanvasBoundary onError={onLost}>
          <LensScene
            metrics={metrics}
            tier={tier}
            reduced={reduced}
            paused={offscreen || hidden}
            onReady={onReady}
            onLost={onLost}
          />
        </CanvasBoundary>
      )}
    </div>
  );
}
