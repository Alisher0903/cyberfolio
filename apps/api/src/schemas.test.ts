import { describe, expect, it } from 'vitest';
import {
  contactMessageSchema,
  experienceSchema,
  projectSchema,
  resumeDataSchema,
  skillCategorySchema,
  socialLinkSchema,
} from './schemas';

describe('API input schemas', () => {
  it('only accepts http(s) project links', () => {
    const base = { slug: 'demo', title: 'Demo' };
    expect(projectSchema.safeParse({ ...base, live_url: 'https://example.com' }).success).toBe(
      true,
    );
    expect(projectSchema.safeParse({ ...base, live_url: '' }).success).toBe(true);
    expect(projectSchema.safeParse({ ...base, live_url: 'javascript:alert(1)' }).success).toBe(
      false,
    );
    expect(projectSchema.safeParse({ ...base, github_url: 'data:text/html,x' }).success).toBe(
      false,
    );
  });

  it('accepts web, mail and phone social links but not script URLs', () => {
    const base = { label: 'Link' };
    for (const href of ['https://github.com/x', 'mailto:a@example.com', 'tel:+998900000000']) {
      expect(socialLinkSchema.safeParse({ ...base, href }).success).toBe(true);
    }
    expect(socialLinkSchema.safeParse({ ...base, href: 'javascript:alert(1)' }).success).toBe(
      false,
    );
  });

  it('rejects invalid project slugs', () => {
    const result = projectSchema.safeParse({ slug: 'Bad Slug', title: 'Project' });
    expect(result.success).toBe(false);
  });

  it('accepts a valid project with defaults', () => {
    const result = projectSchema.safeParse({ slug: 'valid-project', title: 'Project' });
    expect(result.success).toBe(true);
    if (result.success) expect(result.data.status).toBe('draft');
  });

  it('rejects contact spam honeypot values', () => {
    const result = contactMessageSchema.safeParse({
      name: 'Test User',
      email: 'test@example.com',
      message: 'A sufficiently long test message',
      website: 'spam.example',
    });
    expect(result.success).toBe(false);
  });

  it('normalizes experience and skill defaults', () => {
    expect(experienceSchema.parse({ role: 'Engineer', company: 'Company' }).tags).toEqual([]);
    expect(skillCategorySchema.parse({ name: 'Frontend', slug: 'frontend' }).skills).toEqual([]);
  });

  it('accepts every resume template and accent colour, and rejects unknown ones', () => {
    const resume = {
      name: 'A',
      title: '',
      email: '',
      phone: '',
      location: '',
      website: '',
      github: '',
      linkedin: '',
      summary: '',
      work: [],
      education: [],
      projects: [],
      skillGroups: [],
      trainings: [],
      languages: [],
      colorTheme: 'navy',
      layoutStyle: 'professional',
      showPhoto: false,
    };
    for (const layoutStyle of [
      'professional',
      'classic',
      'modern',
      'minimal',
      'compact',
      'terminal',
    ]) {
      expect(resumeDataSchema.safeParse({ ...resume, layoutStyle }).success).toBe(true);
    }
    for (const colorTheme of ['navy', 'slate', 'green', 'cyan', 'red', 'amber', 'violet']) {
      expect(resumeDataSchema.safeParse({ ...resume, colorTheme }).success).toBe(true);
    }
    expect(resumeDataSchema.safeParse({ ...resume, layoutStyle: 'fancy' }).success).toBe(false);
    expect(resumeDataSchema.safeParse({ ...resume, colorTheme: 'pink' }).success).toBe(false);
  });
});
