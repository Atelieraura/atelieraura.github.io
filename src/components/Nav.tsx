import { createRef } from "react";

import { Engine } from "../core/Engine";
import { Icon } from "./Icon";
import { Link } from "./Link";
import { Logo } from "./Logo";
import { View } from "./View";

interface NavItem {
  readonly href: string;
  readonly label: string;
}

const ITEMS: readonly NavItem[] = [
  { href: "#products", label: "Products" },
  { href: "#work", label: "Work" },
  { href: "#craft", label: "Craft" },
  { href: "#process", label: "Process" },
  { href: "#faq", label: "Questions" },
];

interface NavProps {
  onConnect: () => void;
}

/**
 * Top bar. On phones it is a slim brand bar above the tab bar. From tablet
 * width up it becomes a floating pill with section links. It tucks away while
 * scrolling down and returns on scroll up.
 */
export class Nav extends View<NavProps> {
  private readonly root = createRef<HTMLElement>();
  private lastY = 0;
  private hidden = false;

  override componentDidMount(): void {
    this.lastY = window.scrollY;
    this.bag.add(
      Engine.shared.ticker.add(() => {
        const y = window.scrollY;
        const el = this.root.current;
        if (!el) return;
        const delta = y - this.lastY;
        if (Math.abs(delta) > 6) {
          const shouldHide = delta > 0 && y > 200;
          if (shouldHide !== this.hidden) {
            this.hidden = shouldHide;
            el.dataset.hidden = String(shouldHide);
          }
          this.lastY = y;
        }
        el.dataset.scrolled = String(y > 24);
      }),
    );
  }

  override render() {
    return (
      <header className="nav" ref={this.root}>
        <nav className="nav__bar" aria-label="Primary">
          <Link href="#top" className="nav__brand" ariaLabel="Atelier Aura, back to top">
            <Logo variant="mark" className="nav__mark" decorative />
            <span className="nav__name">Atelier Aura</span>
          </Link>

          <ul className="nav__links">
            {ITEMS.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="nav__link">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>

          <button type="button" className="nav__cta" onClick={this.props.onConnect}>
            <span>Connect</span>
            <Icon name="arrow-up-right" size={16} />
          </button>
        </nav>
      </header>
    );
  }
}
