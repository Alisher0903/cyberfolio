import type { LayoutStyle } from '@/store/resumeStore';

export type ResumeSectionKey =
  | 'summary'
  | 'contact'
  | 'experience'
  | 'projects'
  | 'training'
  | 'education'
  | 'skills'
  | 'languages';

export interface ResumeTemplate {
  /** `single` keeps one reading column; `split` adds a side column. */
  layout: 'single' | 'split';
  main: ResumeSectionKey[];
  side: ResumeSectionKey[];
  /** Contact details go in the side column instead of the header. */
  contactInSide: boolean;
  /** Single-column templates are parsed reliably by applicant tracking systems. */
  ats: boolean;
  /** The template ignores the accent colour. */
  monochrome: boolean;
}

export const resumeTemplates: Record<LayoutStyle, ResumeTemplate> = {
  professional: {
    layout: 'single',
    main: ['summary', 'experience', 'projects', 'skills', 'education', 'training', 'languages'],
    side: [],
    contactInSide: false,
    ats: true,
    monochrome: false,
  },
  classic: {
    layout: 'single',
    main: ['summary', 'experience', 'education', 'training', 'skills', 'languages', 'projects'],
    side: [],
    contactInSide: false,
    ats: true,
    monochrome: false,
  },
  modern: {
    layout: 'split',
    main: ['summary', 'experience', 'projects', 'training'],
    side: ['contact', 'skills', 'education', 'languages'],
    contactInSide: true,
    ats: false,
    monochrome: false,
  },
  minimal: {
    layout: 'single',
    main: ['summary', 'experience', 'projects', 'education', 'training', 'skills', 'languages'],
    side: [],
    contactInSide: false,
    ats: true,
    monochrome: true,
  },
  compact: {
    layout: 'single',
    main: ['summary', 'skills', 'experience', 'projects', 'education', 'training', 'languages'],
    side: [],
    contactInSide: false,
    ats: true,
    monochrome: false,
  },
  terminal: {
    layout: 'split',
    main: ['summary', 'experience', 'projects', 'training'],
    side: ['skills', 'languages', 'education'],
    contactInSide: false,
    ats: false,
    monochrome: false,
  },
};

/** Splits achievements written one per line or separated with semicolons. */
export function splitHighlights(value: string) {
  return value
    .split(/[;\n]/)
    .map((item) => item.trim())
    .filter(Boolean);
}

export function splitSkills(value: string) {
  return value
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
}

/** Returns an http(s) URL for a user-typed link, or undefined for anything else. */
export function normalizeLink(value: string) {
  const candidate = /^[a-z][a-z\d+.-]*:/i.test(value) ? value : `https://${value}`;
  try {
    const url = new URL(candidate);
    return ['https:', 'http:'].includes(url.protocol) ? url.href : undefined;
  } catch {
    return undefined;
  }
}
