import type { CSSProperties } from 'react';
import type { SimpleIcon } from 'simple-icons';

interface BrandIconProps {
  icon: SimpleIcon;
  className?: string;
  /** When set, the icon is announced to screen readers with this label. */
  title?: string;
}

/**
 * Renders a brand logo from simple-icons in `currentColor`.
 * The brand's own color is exposed as `--brand`, so callers can opt into it
 * (e.g. `hover:text-[color:var(--brand)]`).
 */
export default function BrandIcon({ icon, className = 'w-4 h-4', title }: BrandIconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      style={{ '--brand': `#${icon.hex}` } as CSSProperties}
      role={title ? 'img' : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
    >
      <path d={icon.path} />
    </svg>
  );
}
