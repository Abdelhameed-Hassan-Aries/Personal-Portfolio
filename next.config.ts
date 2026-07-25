import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /**
   * Off because of an upstream bug, not out of preference.
   *
   * @react-three/fiber 9.5's `unmountComponentAtNode` defers
   * `renderer.forceContextLoss()` into a `setTimeout`. React Strict Mode
   * double-invokes effects in development, so the Canvas's cleanup runs,
   * queues that timeout, and the immediately-following second setup
   * re-attaches a new root to the *same* canvas element — so the queued
   * call destroys the context that is now live. The result is a
   * permanently dead WebGL context, in `next dev` only. Production builds
   * never double-invoke, so behaviour there is identical either way.
   *
   * Genuine context loss is still handled by the hero itself — see the
   * `webglcontextlost` handler in LensScene and CanvasBoundary. This flag
   * only stops development from manufacturing a loss on every reload.
   */
  reactStrictMode: false,

  // This project lives in a git worktree beside the parent repo, which
  // also carries a lockfile. Pin the root so Turbopack resolves here.
  turbopack: { root: path.resolve(import.meta.dirname) },
};

export default nextConfig;
