'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import {
  HOME_SECTIONS,
  isHomeSection,
  SECTION_NAVIGATION_EVENT,
  type HomeSection,
} from '@/lib/section-navigation';

interface HomePosition {
  y: number;
  section: HomeSection;
  projectProgress?: number;
  projectScroll?: number;
}
interface SectionIntent {
  section: HomeSection;
  restore?: boolean;
}
const STORAGE_KEY = 'portfolio:home-position:v1';
let lastHistorySave = 0;

function readPosition(preferHistory = false): HomePosition | null {
  try {
    const saved = (
      preferHistory && window.history.state?.portfolioHomePosition
        ? window.history.state.portfolioHomePosition
        : JSON.parse(window.sessionStorage.getItem(STORAGE_KEY) ?? 'null')
    ) as HomePosition | null;
    if (!saved || !Number.isFinite(saved.y) || saved.y < 0 || !isHomeSection(saved.section))
      return null;
    return {
      y: saved.y,
      section: saved.section,
      projectProgress:
        typeof saved.projectProgress === 'number' && Number.isFinite(saved.projectProgress)
          ? Math.max(0, Math.min(1, saved.projectProgress))
          : undefined,
      projectScroll:
        typeof saved.projectScroll === 'number' && Number.isFinite(saved.projectScroll)
          ? Math.max(0, saved.projectScroll)
          : 0,
    };
  } catch {
    return null;
  }
}

function capturePosition(forceHistory = false) {
  let section: HomeSection = 'hero';
  for (const id of HOME_SECTIONS) {
    const element = document.getElementById(id);
    if (element && element.getBoundingClientRect().top <= window.innerHeight * 0.4) section = id;
  }
  const projects = document.getElementById('projects');
  const progress = Number(projects?.dataset.projectProgress);
  const position: HomePosition = { y: window.scrollY, section };
  if (section === 'projects' && Number.isFinite(progress)) {
    position.projectProgress = Math.max(0, Math.min(1, progress));
    position.projectScroll = projects?.querySelector('[data-project-content]')?.scrollTop ?? 0;
  }
  try {
    window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(position));
    // Avoid writing browser history on every animation frame during a long scroll.
    const now = window.performance.now();
    if (forceHistory || now - lastHistorySave >= 500) {
      window.history.replaceState(
        { ...window.history.state, portfolioHomePosition: position },
        '',
        window.location.pathname + window.location.search,
      );
      lastHistorySave = now;
    }
  } catch {
    /* Storage is optional. */
  }
}

export default function SectionNavigation() {
  const pathname = usePathname();
  const router = useRouter();
  const route = useRef(pathname);
  const previousRoute = useRef<string | null>(null);
  const intent = useRef<SectionIntent | null>(null);
  const leaving = useRef(false);
  const restoring = useRef(false);
  const popped = useRef(false);
  const [request, setRequest] = useState(0);

  useEffect(() => {
    const navigate = (next: SectionIntent) => {
      intent.current = next;
      setRequest((value) => value + 1);
      if (window.location.pathname !== '/') router.push('/', { scroll: false });
    };
    const onRequest = (event: Event) => {
      const detail = (event as Event & { detail: SectionIntent }).detail;
      if (isHomeSection(detail?.section)) navigate(detail);
    };
    const onHashChange = (event: Event) => {
      if (window.location.pathname !== '/') return;
      const changedUrl = (event as Event & { newURL?: string }).newURL;
      const section = new URL(changedUrl ?? window.location.href).hash.slice(1);
      window.history.replaceState(
        window.history.state,
        '',
        window.location.pathname + window.location.search,
      );
      if (isHomeSection(section)) navigate({ section });
    };
    const onClick = (event: MouseEvent) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      )
        return;
      const anchor = (event.target as HTMLElement | null)?.closest('a');
      if (!anchor || anchor.target === '_blank' || anchor.hasAttribute('download')) return;
      const target = new URL(anchor.href, window.location.href);
      if (target.origin !== window.location.origin) return;
      if (target.pathname === window.location.pathname && target.hash === '#main-content') {
        event.preventDefault();
        const main = document.getElementById('main-content');
        main?.focus({ preventScroll: true });
        main?.scrollIntoView({ behavior: 'instant' });
        return;
      }
      const requested = anchor.dataset.homeSection ?? target.hash.slice(1);
      if (target.pathname === '/' && isHomeSection(requested)) {
        event.preventDefault();
        navigate({ section: requested, restore: anchor.dataset.restoreHome === 'true' });
        return;
      }
      if (route.current === '/' && target.pathname !== '/') {
        if (!restoring.current) capturePosition(true);
        leaving.current = true;
      }
    };
    let saveFrame = 0;
    const save = () => {
      if (route.current !== '/' || leaving.current || restoring.current || saveFrame) return;
      saveFrame = requestAnimationFrame(() => {
        saveFrame = 0;
        if (route.current === '/' && !leaving.current && !restoring.current) capturePosition();
      });
    };
    const onPopState = () => {
      popped.current = true;
      leaving.current = true;
      if (window.location.pathname === '/') setRequest((value) => value + 1);
    };
    document.addEventListener('click', onClick, true);
    document.addEventListener('scroll', save, true);
    window.addEventListener('popstate', onPopState);
    window.addEventListener('hashchange', onHashChange);
    window.addEventListener(SECTION_NAVIGATION_EVENT, onRequest);
    return () => {
      document.removeEventListener('click', onClick, true);
      document.removeEventListener('scroll', save, true);
      window.removeEventListener('popstate', onPopState);
      window.removeEventListener('hashchange', onHashChange);
      window.removeEventListener(SECTION_NAVIGATION_EVENT, onRequest);
      cancelAnimationFrame(saveFrame);
    };
  }, [router]);

  useEffect(() => {
    const previous = previousRoute.current;
    previousRoute.current = pathname;
    route.current = pathname;
    if (pathname !== '/') return;

    const explicit = intent.current;
    intent.current = null;
    const legacySection = window.location.hash.slice(1);
    if (window.location.hash)
      window.history.replaceState(
        window.history.state,
        '',
        window.location.pathname + window.location.search,
      );
    const reload =
      (window.performance.getEntriesByType('navigation')[0] as { type?: string } | undefined)
        ?.type === 'reload';
    const shouldRestore =
      popped.current || (previous !== null && previous !== '/') || (previous === null && reload);
    popped.current = false;
    const candidate =
      explicit?.restore || (!explicit && shouldRestore) ? readPosition(!explicit) : null;
    const saved =
      explicit?.section === 'projects' && candidate?.section !== 'projects' ? null : candidate;
    const section =
      (explicit?.restore ? saved?.section : undefined) ??
      explicit?.section ??
      (isHomeSection(legacySection) ? legacySection : saved?.section);
    leaving.current = false;
    if (!section) return;

    restoring.current = true;
    let cancelled = false;
    let frame = 0;
    let stableFrames = 0;
    let lastTarget = -1;
    const deadline = window.performance.now() + 12000;
    const interrupt = () => {
      cancelled = true;
      restoring.current = false;
      cancelAnimationFrame(frame);
    };
    const tick = () => {
      if (cancelled) return;
      const projects = document.getElementById('projects');
      const ready =
        document.querySelector('[data-home-ready="true"]') &&
        (!projects || projects.dataset.projectsReady === 'true');
      if (!ready && window.performance.now() < deadline) {
        frame = requestAnimationFrame(tick);
        return;
      }
      const element = document.getElementById(section) ?? document.getElementById('about');
      if (!element) {
        restoring.current = false;
        return;
      }
      let top = element.getBoundingClientRect().top + window.scrollY - 64;
      if (saved && saved.section === section) {
        top = saved.y;
        if (section === 'projects' && saved.projectProgress !== undefined && projects) {
          const start = Number(projects.dataset.projectStart);
          const end = Number(projects.dataset.projectEnd);
          if (Number.isFinite(start) && end > start)
            top = start + (end - start) * saved.projectProgress;
        }
      } else if (section === 'projects' && projects?.dataset.projectStart) {
        top = Number(projects.dataset.projectStart) + 1;
      }
      top = Math.max(0, Math.min(top, document.documentElement.scrollHeight - window.innerHeight));
      stableFrames = Math.abs(top - lastTarget) < 1 ? stableFrames + 1 : 0;
      lastTarget = top;
      const smooth =
        explicit && !saved && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (smooth) {
        window.scrollTo({ top, behavior: 'smooth' });
        restoring.current = false;
        return;
      }
      window.scrollTo({ top, behavior: 'instant' });
      const content = projects?.querySelector('[data-project-content]');
      if (saved?.section === 'projects' && content) content.scrollTop = saved.projectScroll ?? 0;
      if (stableFrames < 8) {
        frame = requestAnimationFrame(tick);
        return;
      }
      restoring.current = false;
      capturePosition(true);
    };
    frame = requestAnimationFrame(tick);
    window.addEventListener('wheel', interrupt, { passive: true });
    window.addEventListener('touchstart', interrupt, { passive: true });
    window.addEventListener('keydown', interrupt);
    return () => {
      interrupt();
      window.removeEventListener('wheel', interrupt);
      window.removeEventListener('touchstart', interrupt);
      window.removeEventListener('keydown', interrupt);
    };
  }, [pathname, request]);
  return null;
}
