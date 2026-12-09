import { Pointer } from "./Pointer";
import { RevealObserver } from "./Reveal";
import { SmoothScroll } from "./SmoothScroll";
import { Ticker } from "./Ticker";

/**
 * Composition root for the runtime systems. Created once on the client.
 */
export class Engine {
  private static instance?: Engine;

  static get shared(): Engine {
    if (!Engine.instance) Engine.instance = new Engine();
    return Engine.instance;
  }

  readonly ticker = Ticker.shared;
  readonly pointer = new Pointer(this.ticker);
  readonly scroll = new SmoothScroll(this.ticker);
  readonly reveal = new RevealObserver();
  readonly reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  private booted = false;

  boot(): void {
    if (this.booted) return;
    this.booted = true;
    this.pointer.start();
    this.scroll.start();
    this.reveal.start();
    window.addEventListener("aura:scrollto", this.onScrollTo as EventListener);
    document.addEventListener("click", this.onAnchorClick);
  }

  private readonly onScrollTo = (ev: CustomEvent<Element>): void => {
    this.scroll.scrollToElement(ev.detail, -8);
  };

  private readonly onAnchorClick = (ev: MouseEvent): void => {
    if (ev.defaultPrevented || ev.button !== 0 || ev.metaKey || ev.ctrlKey || ev.shiftKey) return;
    const anchor = (ev.target as Element | null)?.closest<HTMLAnchorElement>("a[href^='#']");
    if (!anchor) return;
    const id = anchor.getAttribute("href")?.slice(1);
    if (!id) return;
    const el = document.getElementById(id);
    if (!el) return;
    ev.preventDefault();
    this.scroll.scrollToElement(el, -8);
    window.history.replaceState({}, "", `#${id}`);
  };
}
