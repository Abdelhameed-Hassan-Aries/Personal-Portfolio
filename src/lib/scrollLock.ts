type Lockable = { stop: () => void; start: () => void };

let instance: Lockable | null = null;

/** Registered by SmoothScroll so overlays can pause momentum scrolling. */
export function registerScroller(next: Lockable | null) {
  instance = next;
}

export function lockScroll() {
  instance?.stop();
  if (typeof document !== "undefined") {
    document.documentElement.style.overflow = "hidden";
  }
}

export function unlockScroll() {
  instance?.start();
  if (typeof document !== "undefined") {
    document.documentElement.style.overflow = "";
  }
}
