import { Component, type ReactNode } from "react";

interface LinkProps {
  href: string;
  className?: string;
  children?: ReactNode;
  ariaLabel?: string;
  cursor?: string;
  /** Called on click, used to close menus before an in page jump. */
  onNavigate?: () => void;
}

/**
 * Anchor wrapper. Hash links are smooth scrolled by the Engine, anything that
 * starts with http opens in a new tab with safe rel attributes.
 */
export class Link extends Component<LinkProps> {
  override render() {
    const { href, className, children, ariaLabel, cursor, onNavigate } = this.props;
    const external = /^https?:\/\//.test(href);
    return (
      <a
        href={href}
        className={className}
        aria-label={ariaLabel}
        data-cursor={cursor}
        onClick={onNavigate}
        {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      >
        {children}
      </a>
    );
  }
}
