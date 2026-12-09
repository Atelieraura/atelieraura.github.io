export interface IDisposable {
  dispose(): void;
}

/** Collects teardown callbacks so owners can release everything in one call. */
export class DisposableBag implements IDisposable {
  private readonly teardown: Array<() => void> = [];

  add(fn: () => void): void {
    this.teardown.push(fn);
  }

  listen<K extends keyof WindowEventMap>(
    target: Window,
    type: K,
    handler: (ev: WindowEventMap[K]) => void,
    options?: AddEventListenerOptions,
  ): void;
  listen<K extends keyof DocumentEventMap>(
    target: Document,
    type: K,
    handler: (ev: DocumentEventMap[K]) => void,
    options?: AddEventListenerOptions,
  ): void;
  listen<K extends keyof HTMLElementEventMap>(
    target: HTMLElement,
    type: K,
    handler: (ev: HTMLElementEventMap[K]) => void,
    options?: AddEventListenerOptions,
  ): void;
  listen(
    target: EventTarget,
    type: string,
    handler: (ev: never) => void,
    options?: AddEventListenerOptions,
  ): void {
    target.addEventListener(type, handler as EventListener, options);
    this.teardown.push(() => target.removeEventListener(type, handler as EventListener, options));
  }

  dispose(): void {
    while (this.teardown.length) {
      try {
        this.teardown.pop()?.();
      } catch {
        /* teardown must never throw */
      }
    }
  }
}
