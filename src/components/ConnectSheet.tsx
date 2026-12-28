import { createRef, type PointerEvent as ReactPointerEvent } from "react";

import { SITE } from "../config/site";
import { Engine } from "../core/Engine";
import { Haptics } from "../core/Haptics";
import { PwaService, type InstallMode } from "../core/PwaService";
import { Icon } from "./Icon";
import type { IconName } from "./icons";
import { View } from "./View";

interface Channel {
  readonly icon: IconName;
  readonly title: string;
  readonly note: string;
  readonly href: string;
  readonly primary?: boolean;
}

const CHANNELS: readonly Channel[] = [
  { icon: "linkedin", title: "LinkedIn", note: "Message the studio", href: SITE.links.linkedin, primary: true },
  { icon: "instagram", title: "Instagram", note: SITE.socialHandle, href: SITE.links.instagram },
  { icon: "x", title: "X", note: SITE.socialHandle, href: SITE.links.x },
  { icon: "github", title: "GitHub", note: "Our code, in the open", href: SITE.links.github },
  { icon: "film", title: "Phosphene", note: "Moving image reel", href: SITE.links.phosphene },
  { icon: "grid", title: "Portfolio", note: "Design and development", href: SITE.links.portfolio },
  { icon: "play", title: "Theory Gambit", note: "A game theory book you can play", href: SITE.links.gambit },
];

interface SheetProps {
  open: boolean;
  onClose: () => void;
}

interface SheetState {
  mode: InstallMode;
  hint: boolean;
}

/**
 * Bottom sheet on phones, centered dialog on larger screens. Holds every
 * outbound channel and the install action. Swipe down on the handle to close.
 */
export class ConnectSheet extends View<SheetProps, SheetState> {
  override state: SheetState = { mode: "none", hint: false };
  private readonly panel = createRef<HTMLDivElement>();
  private readonly closeBtn = createRef<HTMLButtonElement>();
  private dragStart = 0;
  private dragging = false;

  override componentDidMount(): void {
    const pwa = PwaService.shared;
    this.setState({ mode: pwa.mode });
    this.bag.add(pwa.subscribe(() => this.setState({ mode: pwa.mode })));
    this.bag.listen(window, "keydown", (ev) => {
      if (ev.key === "Escape" && this.props.open) this.props.onClose();
    });
  }

  override componentDidUpdate(prev: SheetProps): void {
    if (prev.open === this.props.open) return;
    const html = document.documentElement;
    if (this.props.open) {
      html.classList.add("sheet-open");
      Engine.shared.scroll.lock();
      this.setState({ hint: false });
      window.setTimeout(() => this.closeBtn.current?.focus(), 60);
    } else {
      html.classList.remove("sheet-open");
      Engine.shared.scroll.unlock();
    }
  }

  private readonly onDown = (ev: ReactPointerEvent<HTMLDivElement>): void => {
    this.dragging = true;
    this.dragStart = ev.clientY;
    ev.currentTarget.setPointerCapture(ev.pointerId);
    this.panel.current?.classList.add("is-dragging");
  };

  private readonly onMove = (ev: ReactPointerEvent<HTMLDivElement>): void => {
    if (!this.dragging || !this.panel.current) return;
    const dy = Math.max(0, ev.clientY - this.dragStart);
    this.panel.current.style.setProperty("--drag", `${dy}px`);
  };

  private readonly onUp = (ev: ReactPointerEvent<HTMLDivElement>): void => {
    if (!this.dragging || !this.panel.current) return;
    this.dragging = false;
    const dy = ev.clientY - this.dragStart;
    this.panel.current.classList.remove("is-dragging");
    this.panel.current.style.setProperty("--drag", "0px");
    if (dy > 90) this.props.onClose();
  };

  private readonly install = async (): Promise<void> => {
    Haptics.tap();
    const mode = PwaService.shared.mode;
    if (mode === "prompt") await PwaService.shared.install();
    else this.setState({ hint: !this.state.hint });
  };

  override render() {
    const { open, onClose } = this.props;
    const { mode, hint } = this.state;
    const showInstall = mode === "prompt" || mode === "ios";
    return (
      <div className="sheet" data-open={open} aria-hidden={!open}>
        <button type="button" className="sheet__scrim" tabIndex={-1} aria-label="Close" onClick={onClose} />
        <div
          className="sheet__panel"
          ref={this.panel}
          role="dialog"
          aria-modal="true"
          aria-labelledby="sheet-title"
        >
          <div
            className="sheet__grab"
            onPointerDown={this.onDown}
            onPointerMove={this.onMove}
            onPointerUp={this.onUp}
            onPointerCancel={this.onUp}
          >
            <span className="sheet__handle" aria-hidden="true" />
          </div>

          <div className="sheet__head">
            <div>
              <p className="eyebrow">Atelier Aura</p>
              <h2 className="sheet__title" id="sheet-title">Connect</h2>
            </div>
            <button type="button" className="sheet__close" onClick={onClose} ref={this.closeBtn} aria-label="Close">
              <Icon name="close" size={20} />
            </button>
          </div>

          <ul className="sheet__list">
            {CHANNELS.map((c) => (
              <li key={c.title}>
                <a
                  className={`chan${c.primary ? " chan--primary" : ""}`}
                  href={c.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  tabIndex={open ? 0 : -1}
                  onClick={() => Haptics.tap()}
                >
                  <span className="chan__icon"><Icon name={c.icon} size={22} /></span>
                  <span className="chan__text">
                    <strong>{c.title}</strong>
                    <small>{c.note}</small>
                  </span>
                  <Icon name="arrow-up-right" size={18} className="chan__arrow" />
                </a>
              </li>
            ))}
          </ul>

          {showInstall ? (
            <div className="install">
              <button type="button" className="install__btn" onClick={this.install} tabIndex={open ? 0 : -1}>
                <Icon name="install" size={22} />
                <span>
                  <strong>Install the app</strong>
                  <small>Add Atelier Aura to your home screen</small>
                </span>
              </button>
              {mode === "ios" && hint ? (
                <p className="install__hint" role="status">
                  Tap <Icon name="share" size={16} /> Share in Safari, then choose Add to Home Screen.
                </p>
              ) : null}
            </div>
          ) : null}
        </div>
      </div>
    );
  }
}
