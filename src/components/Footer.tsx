import { createRef } from "react";

import { Wordmark } from "../brand/geometry";
import { SITE } from "../config/site";
import { PwaService, type InstallMode } from "../core/PwaService";
import { Icon } from "./Icon";
import { Link } from "./Link";
import { Logo } from "./Logo";
import { View } from "./View";

interface FooterState {
  mode: InstallMode;
}

export class Footer extends View<object, FooterState> {
  override state: FooterState = { mode: "none" };
  private readonly giant = createRef<HTMLDivElement>();

  override componentDidMount(): void {
    const pwa = PwaService.shared;
    this.setState({ mode: pwa.mode });
    this.bag.add(pwa.subscribe(() => this.setState({ mode: pwa.mode })));
  }

  override render() {
    const word = Wordmark.build("ATELIER AURA");
    const canInstall = this.state.mode === "prompt" || this.state.mode === "ios";
    return (
      <footer className="footer">
        <div className="wrap footer__grid">
          <div className="footer__brand">
            <Logo variant="horizontal" className="footer__logo" />
            <p className="footer__pitch">
              A motion graphics and video studio. We design, animate and code work that moves people.
            </p>
            {canInstall ? (
              <button
                type="button"
                className="footer__install"
                onClick={() => window.dispatchEvent(new CustomEvent("aura:connect"))}
              >
                <Icon name="install" size={18} /> Install the app
              </button>
            ) : null}
          </div>

          <nav className="footer__col" aria-label="Studio">
            <h2 className="footer__head">Studio</h2>
            <ul>
              <li><Link href="#work">Work</Link></li>
              <li><Link href="#craft">Craft</Link></li>
              <li><Link href="#process">Process</Link></li>
              <li><Link href="#faq">Questions</Link></li>
            </ul>
          </nav>

          <nav className="footer__col" aria-label="Elsewhere">
            <h2 className="footer__head">Elsewhere</h2>
            <ul>
              <li>
                <Link href={SITE.links.linkedin} className="footer__ext">
                  <Icon name="linkedin" size={18} /> LinkedIn
                </Link>
              </li>
              <li>
                <Link href={SITE.links.instagram} className="footer__ext">
                  <Icon name="instagram" size={18} /> Instagram
                </Link>
              </li>
              <li>
                <Link href={SITE.links.x} className="footer__ext">
                  <Icon name="x" size={18} /> X
                </Link>
              </li>
              <li>
                <Link href={SITE.links.github} className="footer__ext">
                  <Icon name="github" size={18} /> GitHub
                </Link>
              </li>
              <li>
                <Link href={SITE.links.phosphene} className="footer__ext">
                  <Icon name="film" size={18} /> Phosphene reel
                </Link>
              </li>
              <li>
                <Link href={SITE.links.portfolio} className="footer__ext">
                  <Icon name="grid" size={18} /> Portfolio
                </Link>
              </li>
              <li>
                <Link href={SITE.links.gambit} className="footer__ext">
                  <Icon name="play" size={18} /> Theory Gambit
                </Link>
              </li>
            </ul>
          </nav>
        </div>

        <div className="footer__giant" aria-hidden="true" data-reveal ref={this.giant}>
          <svg viewBox={`0 0 ${Math.ceil(word.width) + 8} 26`} preserveAspectRatio="xMidYMid meet">
            <path d={word.d} transform="translate(4 3)" pathLength={1} />
          </svg>
        </div>

        <div className="wrap footer__legal">
          <span>© {SITE.year} Atelier Aura. All rights reserved.</span>
          <span>Designed and coded in house.</span>
        </div>
      </footer>
    );
  }
}
