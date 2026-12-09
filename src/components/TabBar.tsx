import { createRef } from "react";

import { Engine } from "../core/Engine";
import { Haptics } from "../core/Haptics";
import { Icon } from "./Icon";
import type { IconName } from "./icons";
import { View } from "./View";

type TabKey = "home" | "work" | "craft" | "process" | "connect";

interface Tab {
  readonly key: TabKey;
  readonly label: string;
  readonly icon: IconName;
  readonly href?: string;
}

const TABS: readonly Tab[] = [
  { key: "home", label: "Home", icon: "home", href: "#top" },
  { key: "work", label: "Work", icon: "film", href: "#work" },
  { key: "craft", label: "Craft", icon: "layers", href: "#craft" },
  { key: "process", label: "Process", icon: "timeline", href: "#process" },
  { key: "connect", label: "Connect", icon: "sparkle" },
];

/** Section id to the tab that should light up while that section is in view. */
const SECTION_TO_TAB: ReadonlyArray<readonly [string, TabKey]> = [
  ["top", "home"],
  ["work", "work"],
  ["craft", "craft"],
  ["process", "process"],
  ["lab", "process"],
  ["reel", "process"],
  ["faq", "process"],
  ["start", "connect"],
];

interface TabBarProps {
  onConnect: () => void;
  sheetOpen: boolean;
}

/** Bottom tab bar for phones, the primary navigation of the app. */
export class TabBar extends View<TabBarProps> {
  private readonly root = createRef<HTMLElement>();
  private active: TabKey = "home";

  override componentDidMount(): void {
    let acc = 0;
    this.bag.add(
      Engine.shared.ticker.add((_t, dt) => {
        acc += dt;
        if (acc < 0.12) return;
        acc = 0;
        const line = window.innerHeight * 0.45;
        let current: TabKey = "home";
        for (const [id, tab] of SECTION_TO_TAB) {
          const el = document.getElementById(id);
          if (el && el.getBoundingClientRect().top <= line) current = tab;
        }
        if (current !== this.active) {
          this.active = current;
          this.root.current?.setAttribute("data-active", current);
        }
      }),
    );
  }

  override render() {
    return (
      <nav className="tabbar" ref={this.root} aria-label="App sections" data-active="home">
        <ul className="tabbar__list">
          {TABS.map((tab) => {
            const inner = (
              <>
                <span className="tabbar__icon">
                  <Icon name={tab.icon} size={22} />
                </span>
                <span className="tabbar__label">{tab.label}</span>
              </>
            );
            return (
              <li key={tab.key} className="tabbar__item" data-tab={tab.key}>
                {tab.href ? (
                  <a href={tab.href} className="tabbar__btn" onClick={() => Haptics.tap()}>
                    {inner}
                  </a>
                ) : (
                  <button
                    type="button"
                    className="tabbar__btn"
                    aria-haspopup="dialog"
                    aria-expanded={this.props.sheetOpen}
                    onClick={() => {
                      Haptics.tap();
                      this.props.onConnect();
                    }}
                  >
                    {inner}
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      </nav>
    );
  }
}
