/** Light tactile feedback where the platform allows it. Silent elsewhere. */
export class Haptics {
  static tap(ms = 8): void {
    try {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      navigator.vibrate?.(ms);
    } catch {
      /* vibration is optional */
    }
  }
}
