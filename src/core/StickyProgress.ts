import { MathUtil } from "./MathUtil";

/**
 * Converts scroll position into 0..1 progress for a tall wrapper that contains
 * a sticky child. Progress is 0 when the wrapper top meets the viewport top and
 * 1 when its bottom meets the viewport bottom.
 */
export class StickyProgress {
  constructor(private readonly wrapper: HTMLElement) {}

  get value(): number {
    const rect = this.wrapper.getBoundingClientRect();
    const range = rect.height - window.innerHeight;
    if (range <= 0) return 0;
    return MathUtil.clamp(-rect.top / range, 0, 1);
  }

  /** Progress of an element crossing the viewport: 0 entering, 1 leaving. */
  static crossing(el: HTMLElement): number {
    const rect = el.getBoundingClientRect();
    const total = window.innerHeight + rect.height;
    return MathUtil.clamp((window.innerHeight - rect.top) / total, 0, 1);
  }
}
