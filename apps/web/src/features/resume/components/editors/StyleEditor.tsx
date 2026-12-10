import { layoutOptions } from '../../resume.config';
import { resumeTemplates } from '../../templates/templates';
import { colorThemeIds, themeColors, type LayoutStyle, useResumeStore } from '@/store/resumeStore';
import { cn } from '@/lib/utils';
import { useI18n } from '@/lib/i18n/I18nProvider';

function Line({ w, className, color }: { w: string; className?: string; color?: string }) {
  return (
    <span
      className={cn('block h-[2px] rounded-full bg-[#c9ced6]', className)}
      style={{ width: w, backgroundColor: color }}
    />
  );
}

/** A schematic miniature of each template, so people can pick by shape. */
function TemplateThumb({ id, accent }: { id: LayoutStyle; accent: string }) {
  const body = (
    <span className="mt-1.5 flex flex-col gap-[3px]">
      <Line w="40%" color={accent} />
      <Line w="92%" />
      <Line w="80%" />
      <Line w="40%" color={accent} className="mt-1" />
      <Line w="88%" />
      <Line w="70%" />
    </span>
  );

  if (id === 'modern') {
    return (
      <span className="grid h-full grid-cols-[34%_1fr] overflow-hidden bg-white">
        <span
          className="flex flex-col gap-[3px] border-l-2 p-1.5"
          style={{ borderColor: accent, background: `${accent}14` }}
        >
          <Line w="80%" color={accent} />
          <Line w="90%" />
          <Line w="70%" />
          <Line w="80%" color={accent} className="mt-1" />
          <Line w="60%" />
        </span>
        <span className="p-1.5">
          <Line w="75%" className="h-[4px] bg-[#1b1f24]" />
          {body}
        </span>
      </span>
    );
  }

  if (id === 'terminal') {
    return (
      <span className="block h-full bg-[#070d12] p-1.5">
        <Line w="60%" className="h-[4px]" color="#e8f4fd" />
        <span className="mt-2 grid grid-cols-[2fr_1fr] gap-1.5">
          <span className="flex flex-col gap-[3px]">
            <Line w="40%" color="#00ff87" />
            <Line w="90%" color="#2c4658" />
            <Line w="75%" color="#2c4658" />
            <Line w="40%" color="#00ff87" className="mt-1" />
            <Line w="85%" color="#2c4658" />
          </span>
          <span className="flex flex-col gap-[3px]">
            <Line w="70%" color="#00ff87" />
            <Line w="90%" color="#2c4658" />
            <Line w="60%" color="#2c4658" />
          </span>
        </span>
      </span>
    );
  }

  if (id === 'minimal') {
    return (
      <span className="block h-full bg-white p-2">
        <Line w="65%" className="h-[4px] bg-[#9aa1ab]" />
        {[0, 1, 2].map((row) => (
          <span
            key={row}
            className="mt-2 grid grid-cols-[26%_1fr] gap-1.5 border-t border-[#eceef1] pt-1.5"
          >
            <Line w="80%" className="bg-[#dfe2e6]" />
            <span className="flex flex-col gap-[3px]">
              <Line w="90%" />
              <Line w="70%" />
            </span>
          </span>
        ))}
      </span>
    );
  }

  if (id === 'classic') {
    return (
      <span className="block h-full bg-white p-2">
        <span className="flex flex-col items-center gap-[3px] border-b border-[#1b1f24] pb-1.5">
          <Line w="60%" className="h-[4px] bg-[#1b1f24]" />
          <Line w="40%" />
        </span>
        <span className="mt-1.5 flex flex-col gap-[3px]">
          <Line w="35%" color={accent} />
          <Line w="92%" />
          <Line w="85%" />
          <Line w="35%" color={accent} className="mt-1" />
          <Line w="90%" />
        </span>
      </span>
    );
  }

  if (id === 'compact') {
    return (
      <span className="block h-full bg-white p-1.5">
        <span
          className="flex items-end justify-between border-b-2 pb-1"
          style={{ borderColor: accent }}
        >
          <Line w="45%" className="h-[4px] bg-[#1b1f24]" />
          <span className="flex w-[35%] flex-col items-end gap-[2px]">
            <Line w="100%" />
            <Line w="80%" />
          </span>
        </span>
        {[0, 1, 2].map((row) => (
          <span key={row} className="mt-1 flex flex-col gap-[2px]">
            <span className="block h-[5px] rounded-sm" style={{ background: `${accent}22` }} />
            <Line w="95%" />
            <Line w="85%" />
          </span>
        ))}
      </span>
    );
  }

  return (
    <span className="block h-full bg-white p-2">
      <span className="flex flex-col gap-[3px] border-b-2 pb-1.5" style={{ borderColor: accent }}>
        <Line w="60%" className="h-[4px] bg-[#1b1f24]" />
        <Line w="40%" color={accent} />
      </span>
      {body}
    </span>
  );
}

export function StyleEditor() {
  const { t } = useI18n();
  const { data, update } = useResumeStore();
  const accent = themeColors[data.colorTheme].primary;
  const monochrome = resumeTemplates[data.layoutStyle].monochrome;

  return (
    <section aria-labelledby="style-heading">
      <h2
        id="style-heading"
        className="mb-2 font-mono text-[10px] uppercase tracking-widest text-text-dim"
      >
        {t('resume.layoutStyle')}
      </h2>
      <p className="mb-4 text-[11px] leading-relaxed text-text-dim">{t('resume.templateHint')}</p>
      <div className="mb-6 grid grid-cols-2 gap-2.5">
        {layoutOptions.map((option) => {
          const active = data.layoutStyle === option.id;
          return (
            <button
              key={option.id}
              type="button"
              onClick={() => update({ layoutStyle: option.id })}
              aria-pressed={active}
              className={cn(
                'group flex flex-col rounded-lg border border-border p-2 text-left transition-colors hover:border-accent/30',
                active && 'border-accent/50 bg-accent/[0.07]',
              )}
            >
              <span
                aria-hidden="true"
                className={cn(
                  'mb-2 block aspect-[210/180] overflow-hidden rounded-[3px] ring-1 ring-white/10 transition-transform group-hover:-translate-y-0.5',
                  active && 'ring-accent/60',
                )}
              >
                <TemplateThumb id={option.id} accent={accent} />
              </span>
              <span
                className={cn(
                  'flex items-center justify-between gap-1 font-mono text-[11px] text-text-primary',
                  active && 'text-accent',
                )}
              >
                {t(option.labelKey)}
                {resumeTemplates[option.id].ats ? (
                  <span className="rounded border border-border px-1 py-px text-[8px] uppercase tracking-wider text-text-dim">
                    ATS
                  </span>
                ) : null}
              </span>
              <span className="mt-0.5 block text-[10px] leading-snug text-text-dim">
                {t(option.descriptionKey)}
              </span>
            </button>
          );
        })}
      </div>

      <h2 className="mb-3 font-mono text-[10px] uppercase tracking-widest text-text-dim">
        {t('resume.accentColor')}
      </h2>
      <div className={cn('flex flex-wrap gap-2', monochrome && 'opacity-40')}>
        {colorThemeIds.map((key) => (
          <button
            key={key}
            type="button"
            onClick={() => update({ colorTheme: key })}
            aria-label={t('resume.themeAria', { name: key })}
            aria-pressed={data.colorTheme === key}
            className={cn(
              'h-8 w-8 rounded-full border-2 border-transparent ring-offset-2 ring-offset-surface transition-transform hover:scale-110',
              data.colorTheme === key && 'ring-2 ring-white',
            )}
            style={{
              backgroundColor:
                data.layoutStyle === 'terminal' ? themeColors[key].neon : themeColors[key].primary,
            }}
          />
        ))}
      </div>
    </section>
  );
}
