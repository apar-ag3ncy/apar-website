/**
 * app/portfolio/layout.tsx — Portfolio route layout
 *
 * Wraps portfolio sub-routes. Passes children through with no extra chrome
 * since Navigation + Footer are handled by the root layout.
 */

export default function PortfolioLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
