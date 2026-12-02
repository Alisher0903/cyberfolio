export const HOME_SECTIONS = [
  'hero',
  'about',
  'projects',
  'skills',
  'services',
  'library',
  'contact',
] as const;
export type HomeSection = (typeof HOME_SECTIONS)[number];
export const SECTION_NAVIGATION_EVENT = 'portfolio:navigate-section';

export function isHomeSection(value: unknown): value is HomeSection {
  return typeof value === 'string' && (HOME_SECTIONS as readonly string[]).includes(value);
}

/** One entry point for section buttons; section IDs never enter the URL. */
export function navigateToSection(section: HomeSection) {
  window.dispatchEvent(new window.CustomEvent(SECTION_NAVIGATION_EVENT, { detail: { section } }));
}
