'use client';

import Link from 'next/link';
import { useSearchParams, useRouter } from 'next/navigation';
import { useMemo, useState } from 'react';
import { LanguageSwitcher } from '@/components/layout/LanguageSwitcher';
import { useI18n } from '@/lib/i18n/I18nProvider';
import {
  library,
  currentResume,
  htbProfile,
  formatFileSize,
  labPlatforms,
} from '@/features/library/library';

export default function LibraryClient() {
  const { t } = useI18n();
  const searchParams = useSearchParams();
  const router = useRouter();
  const kind = searchParams.get('type') === 'certificates' ? 'certificates' : 'reports';
  const [query, setQuery] = useState('');
  const category = searchParams.get('category') ?? '';
  const documents = useMemo(() => library.filter((document) => document.kind === kind), [kind]);
  const categories = useMemo(
    () => [...new Set(documents.map((document) => document.category))].sort(),
    [documents],
  );
  const activeCategory = categories.includes(category) ? category : '';
  const visible = documents.filter(
    (document) =>
      (!activeCategory || document.category === activeCategory) &&
      `${document.title} ${document.category}`
        .toLocaleLowerCase()
        .includes(query.trim().toLocaleLowerCase()),
  );
  const updateFilters = (type: string, nextCategory = '') => {
    const params = new URLSearchParams({ type });
    if (nextCategory) params.set('category', nextCategory);
    router.replace(`/library?${params}`, { scroll: false });
  };

  return (
    <div className="min-h-screen bg-bg text-text-primary">
      <header className="border-b border-border bg-bg/95">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-5 md:px-6">
          <Link
            href="/"
            scroll={false}
            data-home-section="library"
            data-restore-home="true"
            className="font-mono text-sm text-text-secondary hover:text-accent"
          >
            ← {t('library.back')}
          </Link>
          <LanguageSwitcher compact />
        </div>
      </header>
      <main
        id="main-content"
        tabIndex={-1}
        className="mx-auto max-w-6xl px-4 py-12 md:px-6 md:py-20"
      >
        <p className="mb-4 font-mono text-xs uppercase tracking-[0.2em] text-accent">
          // {t('library.eyebrow')}
        </p>
        <h1 className="mb-5 text-4xl font-bold md:text-6xl">{t('library.title')}</h1>
        <p className="max-w-2xl leading-relaxed text-text-secondary">{t('library.description')}</p>
        <div className="mt-7 flex flex-wrap gap-3">
          {currentResume && (
            <a
              href={currentResume.url}
              download
              className="rounded border border-accent/30 bg-accent/5 px-4 py-3 font-mono text-sm text-accent hover:bg-accent/10"
            >
              ↓ {t('library.downloadResume')}
            </a>
          )}
          <a
            href={htbProfile}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded border border-border px-4 py-3 font-mono text-sm text-text-secondary hover:text-accent"
          >
            Hack The Box ↗
          </a>
        </div>
        {kind === 'reports' && (
          <section aria-labelledby="lab-platforms" className="mt-12">
            <h2 id="lab-platforms" className="mb-5 text-lg font-semibold">
              {t('library.sources')}
            </h2>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {labPlatforms.map((platform) => {
                const count = documents.filter(
                  (document) => document.category === platform.category,
                ).length;
                return (
                  <div
                    key={platform.category}
                    className={`flex min-w-0 items-center gap-3 rounded-xl border p-4 transition-colors ${activeCategory === platform.category ? 'border-accent/50 bg-accent/5' : 'border-border bg-surface/30'}`}
                  >
                    <span
                      aria-hidden="true"
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-accent/20 bg-accent/5 font-mono text-xs text-accent"
                    >
                      {platform.code}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setQuery('');
                        updateFilters(
                          'reports',
                          activeCategory === platform.category ? '' : platform.category,
                        );
                      }}
                      aria-pressed={activeCategory === platform.category}
                      aria-label={`${platform.name} — ${t('library.platformReports')}`}
                      className="min-w-0 flex-1 text-left hover:text-accent"
                    >
                      <span className="block text-sm font-medium">{platform.name}</span>
                      <span className="mt-1 block font-mono text-xs text-text-secondary">
                        {t('library.results', { count })}
                      </span>
                    </button>
                    <a
                      href={platform.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${platform.name} — ${t('library.visitSource')}`}
                      className="rounded-lg border border-border px-3 py-2 text-accent transition-colors hover:border-accent/50 hover:bg-accent/10"
                    >
                      ↗
                    </a>
                  </div>
                );
              })}
            </div>
          </section>
        )}
        <div
          className="mb-6 mt-14 flex flex-wrap gap-3"
          role="group"
          aria-label={t('library.documentType')}
        >
          {(['reports', 'certificates'] as const).map((type) => (
            <button
              key={type}
              type="button"
              aria-pressed={kind === type}
              onClick={() => {
                setQuery('');
                updateFilters(type);
              }}
              className={`rounded-lg border px-5 py-3 text-sm transition-colors ${kind === type ? 'border-accent/50 bg-accent/10 text-accent' : 'border-border text-text-secondary hover:border-accent/30'}`}
            >
              {t(type === 'reports' ? 'library.reports' : 'library.certificates')}{' '}
              <span className="ml-2 font-mono opacity-70">
                {library.filter((document) => document.kind === type).length}
              </span>
            </button>
          ))}
        </div>
        <div className="grid gap-4 rounded-xl border border-border bg-surface/40 p-4 md:grid-cols-[1fr_240px]">
          <label className="min-w-0 text-xs text-text-secondary">
            {t('library.search')}
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={t('library.searchPlaceholder')}
              className="mt-2 w-full rounded border border-border bg-bg px-4 py-3 text-base text-text-primary outline-none focus:border-accent"
            />
          </label>
          <label className="min-w-0 text-xs text-text-secondary">
            {t('library.category')}
            <select
              value={activeCategory}
              onChange={(event) => updateFilters(kind, event.target.value)}
              className="mt-2 w-full rounded border border-border bg-bg px-3 py-3 text-base text-text-primary outline-none focus:border-accent"
            >
              <option value="">{t('library.allCategories')}</option>
              {categories.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </label>
        </div>
        <p role="status" className="my-6 font-mono text-xs text-text-secondary">
          {t('library.results', { count: visible.length })}
        </p>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((document) => {
            const source =
              kind === 'reports'
                ? labPlatforms.find((platform) => platform.category === document.category)
                : undefined;
            return (
              <article
                key={document.id}
                className="flex min-w-0 flex-col rounded-xl border border-border bg-surface/30 p-6 transition-colors hover:border-accent/40"
              >
                <div className="mb-7 flex items-center justify-between gap-3 font-mono text-xs">
                  {source ? (
                    <a
                      href={source.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="break-words text-accent hover:underline"
                      aria-label={`${document.category} — ${t('library.visitSource')}`}
                    >
                      {document.category} ↗
                    </a>
                  ) : (
                    <span className="break-words text-accent">{document.category}</span>
                  )}
                  <span className="shrink-0 text-text-dim">PDF</span>
                </div>
                <h2 className="mb-3 break-words text-lg font-semibold leading-snug">
                  {document.title}
                </h2>
                <p className="mb-6 font-mono text-xs text-text-secondary">
                  {formatFileSize(document.bytes)}
                </p>
                <div className="mt-auto flex flex-wrap gap-3 border-t border-border pt-4">
                  <a
                    href={document.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${t('library.view')}: ${document.title}`}
                    className="rounded border border-border px-3 py-2 text-sm text-accent hover:bg-accent/10"
                  >
                    {t('library.view')} ↗
                  </a>
                  <a
                    href={document.url}
                    download
                    aria-label={`${t('library.download')}: ${document.title}`}
                    className="rounded px-3 py-2 text-sm text-text-secondary hover:text-accent"
                  >
                    ↓ {t('library.download')}
                  </a>
                </div>
              </article>
            );
          })}
        </div>
        {visible.length === 0 && (
          <div className="rounded-xl border border-dashed border-border px-6 py-16 text-center">
            <p className="mb-5 text-text-secondary">{t('library.noResults')}</p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                updateFilters(kind);
              }}
              className="text-sm text-accent underline underline-offset-4"
            >
              {t('library.reset')}
            </button>
          </div>
        )}
      </main>
    </div>
  );
}
