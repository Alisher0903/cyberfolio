import type { TranslationStore } from '@alisherdev/shared';
import type { Project } from '@/types/project';
import { getProjectImageUrl } from './project-image';

export interface ExperienceItem {
  id?: string;
  role: string;
  company: string;
  period: string;
  description: string;
  tags: readonly string[];
}

export interface SocialItem {
  id?: string;
  label: string;
  handle: string;
  href: string;
  color: string;
}

export interface PortfolioData {
  projects: Project[];
  experience: ExperienceItem[];
  skills: Record<string, readonly string[]>;
  socials: SocialItem[];
  settings: Record<string, Record<string, unknown>>;
  translations: TranslationStore | null;
  isRemote: boolean;
}

interface ApiProject {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  description: string;
  tech: string[];
  color: string;
  accent_color: string;
  category: string;
  year: string;
  live_url: string;
  github_url: string;
  metrics: Array<{ label: string; value: string }>;
  featured: boolean;
  cover_image_path?: string | null;
}

export interface ApiPortfolio {
  projects: ApiProject[];
  experiences: ExperienceItem[];
  skills: Array<{ name: string; skills: string[] }>;
  socials: SocialItem[];
  settings: Record<string, Record<string, unknown>>;
  translations?: TranslationStore | null;
}

export const fallbackSocials: SocialItem[] = [
  {
    label: 'GitHub',
    handle: '@Alisher0903',
    href: 'https://github.com/Alisher0903',
    color: '#E8F4FD',
  },
  {
    label: 'LinkedIn',
    handle: 'in/alisher-sodiqov',
    href: 'https://www.linkedin.com/in/alisher-sodiqov',
    color: '#0A66C2',
  },
  { label: 'Twitter', handle: '@ascyber777', href: 'https://x.com/ascyber777', color: '#1DA1F2' },
  {
    label: 'Email',
    handle: 'info@alisherdev.uz',
    href: 'mailto:info@alisherdev.uz',
    color: '#00FF87',
  },
];

export const emptyPortfolioData: PortfolioData = {
  projects: [],
  experience: [],
  skills: {},
  socials: fallbackSocials,
  settings: {},
  translations: null,
  isRemote: false,
};

/** Maps the public `/portfolio` API payload to the shape the sections render. */
export function mapPortfolio(remote: ApiPortfolio): PortfolioData {
  const projects: Project[] = remote.projects.map((project, index) => ({
    id: index + 1,
    slug: project.slug,
    title: project.title,
    subtitle: project.subtitle,
    description: project.description,
    tech: project.tech,
    color: project.color,
    accentColor: project.accent_color,
    category: project.category,
    year: project.year,
    link: project.live_url,
    github: project.github_url,
    metrics: project.metrics,
    featured: project.featured,
    coverImage: getProjectImageUrl(project.cover_image_path),
  }));
  return {
    projects,
    experience: remote.experiences,
    skills: Object.fromEntries(remote.skills.map((category) => [category.name, category.skills])),
    socials: remote.socials.length ? remote.socials : fallbackSocials,
    settings: remote.settings ?? {},
    translations: remote.translations ?? null,
    isRemote: true,
  };
}
