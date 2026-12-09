import type { IDisposable } from "./Disposable";

/**
 * Adds the "is-in" class to any [data-reveal] element as it enters the viewport.
 * CSS owns the actual motion so the observer stays tiny.
 */
export class RevealObserver implements IDisposable {
  private observer?: IntersectionObserver;

  start(): void {
    this.observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add("is-in");
          this.observer?.unobserve(entry.target);
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.12 },
    );
    this.scan();
  }

  /** Observe elements that appeared after the first scan, such as a new route. */
  scan(root: ParentNode = document): void {
    if (!this.observer) return;
    root.querySelectorAll<HTMLElement>("[data-reveal]:not(.is-in)").forEach((el) => {
      this.observer?.observe(el);
    });
  }

  dispose(): void {
    this.observer?.disconnect();
  }
}
