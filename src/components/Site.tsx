"use client";

import { useLayoutEffect, useState } from "react";
import FlatSite from "@/components/flat/FlatSite";
import SpatialSite from "@/components/spatial/SpatialSite";

function supportsWebGL() {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(
      canvas.getContext("webgl2") ?? canvas.getContext("webgl"),
    );
  } catch {
    return false;
  }
}

/**
 * The flat page is the server-rendered baseline: it is what no-JS,
 * reduced-motion and small-screen visitors get, and it is designed to
 * stand on its own. Spatial travel is an enhancement layered on top
 * once we know the viewport can carry it.
 */
export default function Site() {
  const [spatial, setSpatial] = useState(false);

  useLayoutEffect(() => {
    const wide = window.matchMedia("(min-width: 768px)");
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
    const gl = supportsWebGL();

    const decide = () => setSpatial(gl && wide.matches && !calm.matches);
    decide();
    wide.addEventListener("change", decide);
    calm.addEventListener("change", decide);
    return () => {
      wide.removeEventListener("change", decide);
      calm.removeEventListener("change", decide);
    };
  }, []);

  return spatial ? <SpatialSite /> : <FlatSite />;
}
