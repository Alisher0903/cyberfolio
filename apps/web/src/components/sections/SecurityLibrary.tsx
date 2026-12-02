'use client';

import Link from 'next/link';
import { useI18n } from '@/lib/i18n/I18nProvider';
import { library, htbProfile } from '@/features/library/library';

export default function SecurityLibrary() {
  const { t } = useI18n();
  const reports = library.filter((document) => document.kind === 'reports');
  const certificates = library.filter((document) => document.kind === 'certificates');

  return (
    <section
      id="library"
      className="border-y border-border bg-surface/30 px-4 py-20 md:px-6 md:py-28"
    >
      <div className="mx-auto max-w-6xl">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className="mb-3 font-mono text-xs uppercase tracking-[0.2em] text-accent">
              // {t('library.eyebrow')}
            </p>
            <h2 className="mb-4 text-3xl font-bold text-text-primary md:text-5xl">
              {t('library.title')}
            </h2>
            <p className="leading-relaxed text-text-secondary">{t('library.description')}</p>
          </div>
          <a
            href={htbProfile}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded border border-accent/30 px-4 py-3 font-mono text-sm text-accent transition-colors hover:bg-accent/10"
          >
            Hack The Box ↗
          </a>
        </div>
        <div className="grid gap-5 md:grid-cols-2">
          {[
            {
              kind: 'reports',
              count: reports.length,
              title: t('library.reports'),
              description: t('library.reportsDescription'),
              symbol: '>_',
            },
            {
              kind: 'certificates',
              count: certificates.length,
              title: t('library.certificates'),
              description: t('library.certificatesDescription'),
              symbol: '◈',
            },
          ].map((item) => (
            <Link
              key={item.kind}
              href={`/library?type=${item.kind}`}
              className="group relative min-w-0 overflow-hidden rounded-xl border border-border bg-bg p-6 transition-colors hover:border-accent/50 md:p-8"
            >
              <div className="mb-8 flex items-start justify-between gap-4">
                <span aria-hidden="true" className="font-mono text-2xl text-accent">
                  {item.symbol}
                </span>
                <span className="font-mono text-4xl text-text-secondary/50">
                  {String(item.count).padStart(2, '0')}
                </span>
              </div>
              <h3 className="mb-3 text-xl font-semibold text-text-primary">
                {item.title}{' '}
                <span className="inline-block text-accent transition-transform group-hover:translate-x-1">
                  ↗
                </span>
              </h3>
              <p className="max-w-md text-sm leading-relaxed text-text-secondary">
                {item.description}
              </p>
              <p className="mt-6 font-mono text-xs text-accent">{t('library.explore')} →</p>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
