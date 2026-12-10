import { forwardRef, useEffect, useRef, useState } from 'react';
import ResumePreview from './preview/ResumePreview';
import type { ResumeData } from '@/store/resumeStore';
import { useI18n } from '@/lib/i18n/I18nProvider';

interface ResumePreviewPanelProps {
  data: ResumeData;
  scale: number;
}

/** A4 page at 96 dpi: 210mm × 297mm. */
const PAGE_WIDTH = 794;
const PAGE_HEIGHT = 1123;

export const ResumePreviewPanel = forwardRef<HTMLDivElement, ResumePreviewPanelProps>(
  ({ data, scale }, ref) => {
    const { t } = useI18n();
    const measureRef = useRef<HTMLDivElement>(null);
    const [contentHeight, setContentHeight] = useState(PAGE_HEIGHT);

    useEffect(() => {
      const preview = measureRef.current?.querySelector<HTMLElement>('#resume-preview');
      if (!preview) return;
      // offsetHeight ignores the CSS scale transform, so this is the real page height.
      const observer = new window.ResizeObserver(() => setContentHeight(preview.offsetHeight));
      observer.observe(preview);
      return () => observer.disconnect();
    }, []);

    // A couple of pixels of rounding should not count as a new page.
    const pages = Math.max(1, Math.ceil((contentHeight - 4) / PAGE_HEIGHT));

    return (
      <div
        className="flex h-full min-h-0 flex-col items-center overflow-auto bg-[#030709] bg-[radial-gradient(rgba(0,212,255,0.03)_1px,transparent_1px)] bg-[length:30px_30px] p-3 sm:p-8"
        role="complementary"
        aria-label={t('resume.previewAria')}
      >
        <p className="mb-4 text-center font-mono text-[10px] text-text-dim">
          {t('resume.livePreview', { percent: Math.round(scale * 100) })}
          <span className={pages > 1 ? 'ml-2 text-amber-300' : 'ml-2'}>
            · {t('resume.pageCount', { count: pages })}
          </span>
        </p>
        <div
          ref={measureRef}
          className="relative shrink-0"
          style={{
            width: `${PAGE_WIDTH * scale}px`,
            height: `${Math.max(contentHeight, PAGE_HEIGHT) * scale}px`,
          }}
        >
          <div ref={ref} className="absolute left-0 top-0 origin-top-left">
            <ResumePreview data={data} scale={scale} />
          </div>
          {Array.from({ length: pages - 1 }, (_, index) => (
            <div
              key={index}
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 border-t border-dashed border-amber-400/70"
              style={{ top: `${PAGE_HEIGHT * (index + 1) * scale}px` }}
            />
          ))}
        </div>
        <p className="mt-6 max-w-sm text-center font-mono text-[10px] leading-relaxed text-text-dim">
          {t('resume.livePreviewNote')}
          <br />
          {t('resume.pdfNote')}
        </p>
      </div>
    );
  },
);

ResumePreviewPanel.displayName = 'ResumePreviewPanel';
