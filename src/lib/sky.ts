const clamp01 = (n: number) => Math.min(1, Math.max(0, n));

/**
 * How strongly the sky shows at the current scroll position: 1 at the top of the
 * hero, 0 behind the reading sections, and up again behind the contact form.
 */
export function skyStrength() {
  const vh = window.innerHeight;
  const hero = 1 - clamp01(window.scrollY / (vh * 0.85));
  const contact = document.getElementById('contact');
  const top = contact ? contact.getBoundingClientRect().top : vh;
  return Math.max(hero, clamp01((vh * 0.5 - top) / (vh * 0.5)) * 0.85);
}
