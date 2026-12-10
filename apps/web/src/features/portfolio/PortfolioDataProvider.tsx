'use client';

import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  localizeExperience,
  localizeProject,
  localizeSettings,
  localizeSocial,
} from '@alisherdev/shared';
import { useI18n } from '@/lib/i18n/I18nProvider';
import {
  emptyPortfolioData,
  mapPortfolio,
  type ApiPortfolio,
  type PortfolioData,
} from './portfolio-data';

export type { SocialItem } from './portfolio-data';

const PortfolioContext = createContext<PortfolioData & { loading: boolean }>({
  ...emptyPortfolioData,
  loading: true,
});

/** Applies the locale overrides to the authored CMS content. */
function localizeData(
  data: PortfolioData,
  locale: ReturnType<typeof useI18n>['locale'],
): PortfolioData {
  const store = data.translations;
  if (!store) return data;
  return {
    ...data,
    projects: data.projects.map((project) =>
      localizeProject(project, store.projects?.[project.slug], locale),
    ),
    experience: data.experience.map((item) =>
      localizeExperience(item, item.id ? store.experiences?.[item.id] : undefined, locale),
    ),
    socials: data.socials.map((item) =>
      localizeSocial(item, item.id ? store.socials?.[item.id] : undefined, locale),
    ),
    settings: Object.fromEntries(
      Object.entries(data.settings).map(([key, value]) => [
        key,
        localizeSettings(value, store.settings?.[key], locale),
      ]),
    ),
  };
}

export function PortfolioDataProvider({
  children,
  initialData = null,
}: {
  children: React.ReactNode;
  /** Server-fetched content, so the first HTML already contains projects and experience. */
  initialData?: PortfolioData | null;
}) {
  const { locale } = useI18n();
  const hasServerData = initialData !== null;
  const [data, setData] = useState<PortfolioData>(initialData ?? emptyPortfolioData);
  const [loading, setLoading] = useState(!hasServerData);

  useEffect(() => {
    if (hasServerData) return;
    try {
      const cached = window.localStorage.getItem('portfolio:last-known-good');
      if (cached) {
        const saved = JSON.parse(cached) as PortfolioData;
        if (
          Array.isArray(saved.projects) &&
          Array.isArray(saved.experience) &&
          Array.isArray(saved.socials) &&
          saved.skills &&
          saved.settings
        )
          setData(saved);
      }
    } catch {
      // Ignore invalid or unavailable browser storage.
    }
  }, [hasServerData]);

  useEffect(() => {
    // Server already rendered fresh content; only fall back to a client fetch when it could not.
    if (hasServerData) return;
    const controller = new AbortController();
    const apiUrl = process.env.NEXT_PUBLIC_API_URL;
    if (!apiUrl) {
      setLoading(false);
      return controller.abort();
    }

    fetch(`${apiUrl}/portfolio`, { signal: controller.signal, cache: 'no-store' })
      .then((response) => {
        if (!response.ok) throw new Error('Portfolio API unavailable');
        return response.json() as Promise<ApiPortfolio>;
      })
      .then((remote) => {
        const nextData = mapPortfolio(remote);
        if (controller.signal.aborted) return;
        setData(nextData);
        try {
          window.localStorage.setItem('portfolio:last-known-good', JSON.stringify(nextData));
        } catch {
          /* Content still works when browser storage is full or blocked. */
        }
      })
      .catch(() => {
        // Keep the last successfully fetched response; never replace it with unrelated demo data.
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [hasServerData]);

  const value = useMemo(
    () => ({ ...localizeData(data, locale), loading }),
    [data, locale, loading],
  );
  return <PortfolioContext.Provider value={value}>{children}</PortfolioContext.Provider>;
}

export function usePortfolioData() {
  return useContext(PortfolioContext);
}
