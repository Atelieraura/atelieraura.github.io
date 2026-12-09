import { Component } from "react";

import { ICONS, type IconName } from "./icons";

interface IconProps {
  name: IconName;
  size?: number;
  className?: string;
  strokeWidth?: number;
}

/** Renders one icon from the Atelier Aura set. Decorative by default. */
export class Icon extends Component<IconProps> {
  override render() {
    const { name, size = 20, className = "", strokeWidth = 1.5 } = this.props;
    return (
      <svg
        className={`icon ${className}`.trim()}
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        focusable="false"
        dangerouslySetInnerHTML={{ __html: ICONS[name] }}
      />
    );
  }
}
