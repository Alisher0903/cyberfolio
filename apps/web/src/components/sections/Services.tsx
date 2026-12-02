'use client';

import { useI18n } from '@/lib/i18n/I18nProvider';
import { navigateToSection } from '@/lib/section-navigation';
import { usePortfolioData } from '@/features/portfolio/PortfolioDataProvider';

const serviceKeys = ['frontend', 'dashboards', 'automation', 'security'] as const;
const symbols = ['</>', '▦', '>_', '⌁'];
const stacks = [
  'React / Next.js / TypeScript',
  'React / TanStack Query / REST API',
  'Python / Bash / Telegram / APIs',
  'Burp Suite / Nmap / Linux',
];

export default function Services() {
  const { t } = useI18n();
  const { projects } = usePortfolioData();
  return (
    <section
      id="services"
      className="scroll-mt-20 border-t border-border bg-bg px-4 py-20 md:px-6 md:py-28"
    >
      <div className="mx-auto max-w-6xl">
        <p className="mb-3 font-mono text-xs text-accent">05 / {t('nav.services')}</p>
        <div className="mb-10 flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-2xl">
            <h2 className="mb-4 text-3xl font-bold text-text-primary md:text-5xl">
              {t('services.heading')}
            </h2>
            <p className="leading-relaxed text-text-secondary">{t('services.description')}</p>
          </div>
          <button
            type="button"
            onClick={() => navigateToSection(projects.length ? 'projects' : 'library')}
            className="rounded border border-border px-4 py-3 font-mono text-sm text-text-secondary transition-colors hover:border-accent/40 hover:text-accent"
          >
            {t('services.work')} ↗
          </button>
        </div>
        <div className="grid gap-5 md:grid-cols-2">
          {serviceKeys.map((key, index) => (
            <article
              key={key}
              className="group flex min-w-0 flex-col rounded-xl border border-border bg-surface/30 p-6 transition-colors hover:border-accent/40 md:p-8"
            >
              <div className="mb-7 flex items-center justify-between gap-4 font-mono">
                <span aria-hidden="true" className="text-xl text-accent">
                  {symbols[index]}
                </span>
                <span className="text-xs text-text-dim">0{index + 1}</span>
              </div>
              <h3 className="mb-3 text-xl font-semibold text-text-primary">
                {t(`services.${key}.title`)}
              </h3>
              <p className="mb-6 text-sm leading-relaxed text-text-secondary">
                {t(`services.${key}.description`)}
              </p>
              <div className="mt-auto border-t border-border pt-5">
                <p className="mb-3 font-mono text-[11px] text-accent/80">{stacks[index]}</p>
                <p className="text-sm leading-relaxed text-text-secondary">
                  {t(`services.${key}.delivery`)}
                </p>
              </div>
            </article>
          ))}
        </div>
        <div className="mt-8 flex flex-wrap items-center justify-between gap-5 rounded-xl border border-accent/20 bg-accent/[0.03] p-6">
          <p className="max-w-2xl text-sm leading-relaxed text-text-secondary">
            {t('services.scope')}
          </p>
          <button
            type="button"
            onClick={() => navigateToSection('contact')}
            className="shrink-0 rounded bg-accent px-5 py-3 font-mono text-sm font-medium text-bg transition-colors hover:bg-accent/90"
          >
            {t('services.cta')} →
          </button>
        </div>
      </div>
    </section>
  );
}
