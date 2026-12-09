import { createRef } from "react";

import { Icon } from "./Icon";
import type { IconName } from "./icons";
import { Link } from "./Link";
import { View } from "./View";
import { Magnetic } from "../core/Magnetic";

interface ButtonProps {
  href: string;
  label: string;
  variant?: "primary" | "ghost" | "light";
  icon?: IconName;
  cursor?: string;
  className?: string;
}

/** Call to action with a magnetic hover and a sweeping fill. */
export class Button extends View<ButtonProps> {
  private readonly wrap = createRef<HTMLSpanElement>();

  override componentDidMount(): void {
    const el = this.wrap.current;
    if (el) this.bag.add(Magnetic.attach(el, 0.18));
  }

  override render() {
    const { href, label, variant = "primary", icon = "arrow-up-right", cursor, className = "" } = this.props;
    return (
      <span className="btn-wrap" ref={this.wrap}>
        <Link href={href} cursor={cursor} className={`btn btn--${variant} ${className}`.trim()}>
          <span className="btn__fill" aria-hidden="true" />
          <span className="btn__label">{label}</span>
          <Icon name={icon} size={18} className="btn__icon" />
        </Link>
      </span>
    );
  }
}
