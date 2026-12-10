import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const colorThemeIds = ['navy', 'slate', 'green', 'cyan', 'red', 'amber', 'violet'] as const;
export const layoutStyleIds = [
  'professional',
  'classic',
  'modern',
  'minimal',
  'compact',
  'terminal',
] as const;
export type ColorTheme = (typeof colorThemeIds)[number];
export type LayoutStyle = (typeof layoutStyleIds)[number];

export interface WorkItem {
  id: string;
  company: string;
  role: string;
  period: string;
  description: string;
  highlights: string;
}
export interface EduItem {
  id: string;
  school: string;
  degree: string;
  year: string;
  gpa?: string;
}
export interface ProjectItem {
  id: string;
  name: string;
  tech: string;
  description: string;
  link?: string;
}
export interface SkillGroup {
  id: string;
  category: string;
  skills: string;
}
export interface TrainingItem {
  id: string;
  course: string;
  provider: string;
  period: string;
  credential?: string;
}
export interface LanguageItem {
  id: string;
  language: string;
  proficiency: string;
}

export interface ResumeData {
  // Personal
  name: string;
  title: string;
  email: string;
  phone: string;
  location: string;
  website: string;
  github: string;
  linkedin: string;
  summary: string;
  // Sections
  work: WorkItem[];
  education: EduItem[];
  projects: ProjectItem[];
  skillGroups: SkillGroup[];
  trainings: TrainingItem[];
  languages: LanguageItem[];
  // Style
  colorTheme: ColorTheme;
  layoutStyle: LayoutStyle;
  showPhoto: boolean;
}

const defaultData: ResumeData = {
  name: 'Your Name',
  title: 'Frontend Engineer & Security Specialist',
  email: 'you@example.com',
  phone: '+1 (555) 000-0000',
  location: 'City, Country',
  website: 'yoursite.dev',
  github: 'github.com/you',
  linkedin: 'linkedin.com/in/you',
  summary:
    'Passionate engineer building secure, high-performance web applications. 4+ years experience across frontend architecture and application security.',
  work: [
    {
      id: 'w1',
      company: 'Acme Corp',
      role: 'Senior Frontend Engineer',
      period: '2022 – Present',
      description: 'Lead frontend architecture for SaaS platform with 100K+ users.',
      highlights:
        'Reduced bundle size by 45%;Improved LCP from 4s to 0.9s;Built design system used across 5 products',
    },
    {
      id: 'w2',
      company: 'Startup XYZ',
      role: 'Frontend Developer',
      period: '2020 – 2022',
      description: 'Built React components and integrated REST/GraphQL APIs.',
      highlights: 'Shipped 30+ features;Led migration from CRA to Next.js',
    },
  ],
  education: [
    {
      id: 'e1',
      school: 'Tashkent University of IT',
      degree: 'B.Sc. Computer Science',
      year: '2020',
      gpa: '3.9',
    },
  ],
  projects: [
    {
      id: 'p1',
      name: 'SecureDash',
      tech: 'Next.js, TypeScript, WebSockets',
      description: 'Real-time security monitoring dashboard with ML anomaly detection.',
      link: 'github.com/you/securedash',
    },
  ],
  skillGroups: [
    { id: 's1', category: 'Frontend', skills: 'React, Next.js, TypeScript, GSAP, Tailwind' },
    { id: 's2', category: 'Security', skills: 'OWASP, Burp Suite, Pentesting, CTF' },
    { id: 's3', category: 'Backend', skills: 'Node.js, Python, PostgreSQL, Redis' },
  ],
  trainings: [],
  languages: [{ id: 'l1', language: 'English', proficiency: 'Professional working proficiency' }],
  colorTheme: 'navy',
  layoutStyle: 'professional',
  showPhoto: false,
};

interface ResumeStore {
  data: ResumeData;
  update: (partial: Partial<ResumeData>) => void;
  updateWork: (id: string, partial: Partial<WorkItem>) => void;
  addWork: () => void;
  removeWork: (id: string) => void;
  updateEdu: (id: string, partial: Partial<EduItem>) => void;
  addEdu: () => void;
  removeEdu: (id: string) => void;
  updateProject: (id: string, partial: Partial<ProjectItem>) => void;
  addProject: () => void;
  removeProject: (id: string) => void;
  updateSkillGroup: (id: string, partial: Partial<SkillGroup>) => void;
  addSkillGroup: () => void;
  removeSkillGroup: (id: string) => void;
  updateTraining: (id: string, partial: Partial<TrainingItem>) => void;
  addTraining: () => void;
  removeTraining: (id: string) => void;
  updateLanguage: (id: string, partial: Partial<LanguageItem>) => void;
  addLanguage: () => void;
  removeLanguage: (id: string) => void;
  reset: () => void;
}

const uid = () => Math.random().toString(36).slice(2, 8);

export const useResumeStore = create<ResumeStore>()(
  persist(
    (set) => ({
      data: defaultData,
      update: (p) => set((s) => ({ data: { ...s.data, ...p } })),

      updateWork: (id, p) =>
        set((s) => ({
          data: { ...s.data, work: s.data.work.map((w) => (w.id === id ? { ...w, ...p } : w)) },
        })),
      addWork: () =>
        set((s) => ({
          data: {
            ...s.data,
            work: [
              ...s.data.work,
              { id: uid(), company: '', role: '', period: '', description: '', highlights: '' },
            ],
          },
        })),
      removeWork: (id) =>
        set((s) => ({ data: { ...s.data, work: s.data.work.filter((w) => w.id !== id) } })),

      updateEdu: (id, p) =>
        set((s) => ({
          data: {
            ...s.data,
            education: s.data.education.map((e) => (e.id === id ? { ...e, ...p } : e)),
          },
        })),
      addEdu: () =>
        set((s) => ({
          data: {
            ...s.data,
            education: [...s.data.education, { id: uid(), school: '', degree: '', year: '' }],
          },
        })),
      removeEdu: (id) =>
        set((s) => ({
          data: { ...s.data, education: s.data.education.filter((e) => e.id !== id) },
        })),

      updateProject: (id, p) =>
        set((s) => ({
          data: {
            ...s.data,
            projects: s.data.projects.map((pr) => (pr.id === id ? { ...pr, ...p } : pr)),
          },
        })),
      addProject: () =>
        set((s) => ({
          data: {
            ...s.data,
            projects: [...s.data.projects, { id: uid(), name: '', tech: '', description: '' }],
          },
        })),
      removeProject: (id) =>
        set((s) => ({ data: { ...s.data, projects: s.data.projects.filter((p) => p.id !== id) } })),

      updateSkillGroup: (id, p) =>
        set((s) => ({
          data: {
            ...s.data,
            skillGroups: s.data.skillGroups.map((sg) => (sg.id === id ? { ...sg, ...p } : sg)),
          },
        })),
      addSkillGroup: () =>
        set((s) => ({
          data: {
            ...s.data,
            skillGroups: [...s.data.skillGroups, { id: uid(), category: '', skills: '' }],
          },
        })),
      removeSkillGroup: (id) =>
        set((s) => ({
          data: { ...s.data, skillGroups: s.data.skillGroups.filter((sg) => sg.id !== id) },
        })),

      updateTraining: (id, p) =>
        set((s) => ({
          data: {
            ...s.data,
            trainings: s.data.trainings.map((item) => (item.id === id ? { ...item, ...p } : item)),
          },
        })),
      addTraining: () =>
        set((s) => ({
          data: {
            ...s.data,
            trainings: [
              ...s.data.trainings,
              { id: uid(), course: '', provider: '', period: '', credential: '' },
            ],
          },
        })),
      removeTraining: (id) =>
        set((s) => ({
          data: { ...s.data, trainings: s.data.trainings.filter((item) => item.id !== id) },
        })),

      updateLanguage: (id, p) =>
        set((s) => ({
          data: {
            ...s.data,
            languages: s.data.languages.map((item) => (item.id === id ? { ...item, ...p } : item)),
          },
        })),
      addLanguage: () =>
        set((s) => ({
          data: {
            ...s.data,
            languages: [...s.data.languages, { id: uid(), language: '', proficiency: '' }],
          },
        })),
      removeLanguage: (id) =>
        set((s) => ({
          data: { ...s.data, languages: s.data.languages.filter((item) => item.id !== id) },
        })),

      reset: () => set({ data: defaultData }),
    }),
    {
      name: 'portfolio-resume-v2',
      version: 3,
      migrate: (persisted) => persisted as ResumeStore,
      merge: (persisted, current) => {
        const saved = persisted as Partial<ResumeStore> | undefined;
        const savedData: Partial<ResumeData> = saved?.data ?? {};
        return {
          ...current,
          ...saved,
          data: {
            ...current.data,
            ...savedData,
            trainings: savedData.trainings ?? [],
            languages: savedData.languages ?? [],
            colorTheme: isColorTheme(savedData.colorTheme) ? savedData.colorTheme : 'navy',
            layoutStyle: isLayoutStyle(savedData.layoutStyle)
              ? savedData.layoutStyle
              : 'professional',
          },
        };
      },
    },
  ),
);

/**
 * `primary` is a print-safe accent that keeps contrast on white paper.
 * `soft` is a light tint for bands and sidebars. `neon` is used only on the dark terminal template.
 */
export const themeColors: Record<ColorTheme, { primary: string; soft: string; neon: string }> = {
  navy: { primary: '#1F3A5F', soft: '#EEF2F7', neon: '#5AB0FF' },
  slate: { primary: '#334155', soft: '#F1F4F8', neon: '#CBD5E1' },
  green: { primary: '#0F6E56', soft: '#EAF4F0', neon: '#00FF87' },
  cyan: { primary: '#0B6A86', soft: '#E8F3F7', neon: '#00D4FF' },
  red: { primary: '#9B1C31', soft: '#F8ECEE', neon: '#FF3B6B' },
  amber: { primary: '#9A5B06', soft: '#FAF3E6', neon: '#FFB800' },
  violet: { primary: '#5B3A9B', soft: '#F1EDF8', neon: '#B98AFF' },
};

export function isColorTheme(value: unknown): value is ColorTheme {
  return typeof value === 'string' && (colorThemeIds as readonly string[]).includes(value);
}

export function isLayoutStyle(value: unknown): value is LayoutStyle {
  return typeof value === 'string' && (layoutStyleIds as readonly string[]).includes(value);
}
