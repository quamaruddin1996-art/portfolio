/* Smooth scrolling with Lenis. Native scrolling is used when reduced motion is on. */
import type Lenis from "lenis";
let lenis: Lenis | null = null;
export const setLenis = (l: Lenis | null) => { lenis = l; };
export const getLenis = () => lenis;
export function goTo(shot: string) {
  const el = document.querySelector<HTMLElement>(`[data-shot="${shot}"]`); if (!el) return;
  const y = el.getBoundingClientRect().top + scrollY + Math.min(24, Math.max(0, el.offsetHeight - innerHeight) * 0.2);
  const far = Math.abs(y - scrollY) > innerHeight * 4;
  if (lenis) lenis.scrollTo(y, { duration: far ? 1.8 : 1.3, force: true }); else scrollTo(0, y);
  const h = el.querySelector<HTMLElement>("h1,h2,h3"); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); }
}
