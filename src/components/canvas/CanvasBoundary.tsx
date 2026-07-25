"use client";

import { Component, type ErrorInfo, type ReactNode } from "react";

type Props = { children: ReactNode; onError: () => void };
type State = { failed: boolean };

/**
 * A WebGL context can vanish for reasons that have nothing to do with
 * this page — a driver reset, a GPU process restart, memory pressure on
 * a software rasteriser. When it does, the hero falls back to its DOM
 * type instead of taking the page down with it.
 */
export default class CanvasBoundary extends Component<Props, State> {
  state: State = { failed: false };

  static getDerivedStateFromError(): State {
    return { failed: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    if (process.env.NODE_ENV !== "production") {
      console.info("[lens] canvas unmounted after an error:", error.message, info.componentStack);
    }
    this.props.onError();
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}
