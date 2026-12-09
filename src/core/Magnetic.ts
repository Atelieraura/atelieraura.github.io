/** Pulls an element toward the pointer while it hovers nearby. */
export class Magnetic {
  static attach(el: HTMLElement, strength = 0.3): () => void {
    const fine = window.matchMedia("(pointer: fine)").matches;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!fine || reduce) return () => undefined;

    const onMove = (ev: PointerEvent): void => {
      const r = el.getBoundingClientRect();
      const x = (ev.clientX - (r.left + r.width / 2)) * strength;
      const y = (ev.clientY - (r.top + r.height / 2)) * strength;
      el.style.setProperty("--mx", `${x.toFixed(1)}px`);
      el.style.setProperty("--my", `${y.toFixed(1)}px`);
    };
    const onLeave = (): void => {
      el.style.setProperty("--mx", "0px");
      el.style.setProperty("--my", "0px");
    };
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerleave", onLeave);
    return () => {
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", onLeave);
    };
  }
}
