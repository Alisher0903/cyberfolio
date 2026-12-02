import type { MetadataRoute } from 'next';
import { getPortfolioProjects } from '@/features/portfolio/portfolio-api';
import { siteConfig } from '@/config/site';

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const projects = await getPortfolioProjects('en');

  const projectPages = projects.map((project) => ({
    url: `${siteConfig.url}/projects/${project.slug}`,
    changeFrequency: 'monthly' as const,
    priority: 0.8,
  }));

  return [
    {
      url: siteConfig.url,
      changeFrequency: 'weekly',
      priority: 1,
    },
    {
      url: `${siteConfig.url}/resume`,
      changeFrequency: 'monthly',
      priority: 0.7,
    },
    ...projectPages,
    { url: `${siteConfig.url}/library`, changeFrequency: 'monthly', priority: 0.8 },
  ];
}
