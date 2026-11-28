import type { ReactNode } from 'react';

/**
 * Shared page width: every page matches the homepage article cards
 * (max-w-6xl, same side gutter and bottom spacing).
 */
export default function PageContainer({ children }: { children: ReactNode }) {
  return <div className="max-w-6xl mx-auto px-4 pb-8">{children}</div>;
}
