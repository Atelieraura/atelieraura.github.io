interface BeforeInstallPromptEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

export type InstallMode = "installed" | "prompt" | "ios" | "none";

/**
 * Handles everything that makes the site behave like an installed app:
 * service worker registration, install prompt capture and platform detection.
 */
export class PwaService {
  private static instance?: PwaService;

  static get shared(): PwaService {
    if (!PwaService.instance) PwaService.instance = new PwaService();
    return PwaService.instance;
  }

  private deferred?: BeforeInstallPromptEvent;
  private readonly listeners = new Set<() => void>();
  private started = false;

  start(): void {
    if (this.started) return;
    this.started = true;

    window.addEventListener("beforeinstallprompt", (ev) => {
      ev.preventDefault();
      this.deferred = ev as BeforeInstallPromptEvent;
      this.emit();
    });
    window.addEventListener("appinstalled", () => {
      this.deferred = undefined;
      this.emit();
    });

    const local = ["localhost", "127.0.0.1"].includes(window.location.hostname);
    if ("serviceWorker" in navigator && !local) {
      window.addEventListener("load", () => {
        navigator.serviceWorker.register("/sw.js").catch(() => undefined);
      });
    }
  }

  subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  get isStandalone(): boolean {
    const nav = window.navigator as Navigator & { standalone?: boolean };
    return window.matchMedia("(display-mode: standalone)").matches || nav.standalone === true;
  }

  get isIos(): boolean {
    const ua = window.navigator.userAgent;
    const iPadOs = /Macintosh/.test(ua) && window.navigator.maxTouchPoints > 1;
    return /iPhone|iPad|iPod/.test(ua) || iPadOs;
  }

  get mode(): InstallMode {
    if (this.isStandalone) return "installed";
    if (this.deferred) return "prompt";
    if (this.isIos) return "ios";
    return "none";
  }

  async install(): Promise<boolean> {
    if (!this.deferred) return false;
    await this.deferred.prompt();
    const choice = await this.deferred.userChoice;
    this.deferred = undefined;
    this.emit();
    return choice.outcome === "accepted";
  }

  private emit(): void {
    for (const l of this.listeners) l();
  }
}
