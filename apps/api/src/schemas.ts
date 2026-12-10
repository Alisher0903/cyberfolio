import { z } from 'zod';

export const metricSchema = z.object({
  label: z.string().trim().min(1).max(80),
  value: z.string().trim().min(1).max(80),
});

/** Empty, or an absolute http(s) URL. Blocks `javascript:` and other script-capable schemes. */
const optionalWebUrl = z
  .string()
  .trim()
  .max(500)
  .refine((value) => value === '' || /^https?:\/\/[^\s]+$/i.test(value), 'Expected an http(s) URL')
  .default('');

/** Social links may also be mail or phone links. */
const socialHref = z
  .string()
  .trim()
  .min(1)
  .max(500)
  .refine((value) => /^(https?:\/\/|mailto:|tel:)[^\s]+$/i.test(value), 'Unsupported link scheme');

export const projectSchema = z.object({
  slug: z
    .string()
    .trim()
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  title: z.string().trim().min(1).max(160),
  subtitle: z.string().trim().max(240).default(''),
  description: z.string().trim().max(5000).default(''),
  tech: z.array(z.string().trim().min(1).max(80)).max(40).default([]),
  color: z
    .string()
    .regex(/^#[0-9a-f]{6}$/i)
    .default('#00FF87'),
  accent_color: z
    .string()
    .regex(/^#[0-9a-f]{6}$/i)
    .default('#00CC6A'),
  category: z.string().trim().max(120).default(''),
  year: z.string().trim().max(20).default(''),
  live_url: optionalWebUrl,
  github_url: optionalWebUrl,
  metrics: z.array(metricSchema).max(12).default([]),
  cover_image_path: z.string().trim().max(500).nullable().optional(),
  featured: z.boolean().default(false),
  status: z.enum(['draft', 'published']).default('draft'),
  sort_order: z.number().int().min(0).default(0),
});

export const projectPatchSchema = projectSchema.partial();

export const contactMessageSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(320),
  message: z.string().trim().min(10).max(5000),
  website: z.string().max(0).optional(),
});

export const experienceSchema = z.object({
  role: z.string().trim().min(1).max(160),
  company: z.string().trim().min(1).max(160),
  period: z.string().trim().max(120).default(''),
  description: z.string().trim().max(5000).default(''),
  tags: z.array(z.string().trim().min(1).max(80)).max(40).default([]),
  status: z.enum(['draft', 'published']).default('draft'),
  sort_order: z.number().int().min(0).default(0),
});

export const skillCategorySchema = z.object({
  name: z.string().trim().min(1).max(120),
  slug: z
    .string()
    .trim()
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  skills: z.array(z.string().trim().min(1).max(120)).max(100).default([]),
  status: z.enum(['draft', 'published']).default('draft'),
  sort_order: z.number().int().min(0).default(0),
});

export const socialLinkSchema = z.object({
  label: z.string().trim().min(1).max(80),
  handle: z.string().trim().max(160).default(''),
  href: socialHref,
  color: z
    .string()
    .regex(/^#[0-9a-f]{6}$/i)
    .default('#00FF87'),
  status: z.enum(['draft', 'published']).default('draft'),
  sort_order: z.number().int().min(0).default(0),
});

export const messageStatusSchema = z.object({
  status: z.enum(['new', 'read', 'archived']),
});

export const projectDetailSchema = z.object({
  challenge: z.string().max(10000).default(''),
  solution: z.string().max(10000).default(''),
  impact: z.string().max(10000).default(''),
  timeline: z.string().max(120).default(''),
  team_size: z.string().max(120).default(''),
  role: z.string().max(200).default(''),
  highlights: z.array(z.string().trim().min(1).max(500)).max(30).default([]),
  code_snippet: z.string().max(30000).default(''),
});

export const siteSettingSchema = z.object({
  value: z.record(z.string(), z.unknown()),
});

const resumeItemId = z.string().trim().min(1).max(80);
const shortText = z.string().max(500);

export const resumeDataSchema = z.object({
  name: shortText,
  title: shortText,
  email: shortText,
  phone: shortText,
  location: shortText,
  website: shortText,
  github: shortText,
  linkedin: shortText,
  summary: z.string().max(5000),
  work: z
    .array(
      z.object({
        id: resumeItemId,
        company: shortText,
        role: shortText,
        period: shortText,
        description: z.string().max(5000),
        highlights: z.string().max(5000),
      }),
    )
    .max(30),
  education: z
    .array(
      z.object({
        id: resumeItemId,
        school: shortText,
        degree: shortText,
        year: shortText,
        gpa: shortText.optional(),
      }),
    )
    .max(30),
  projects: z
    .array(
      z.object({
        id: resumeItemId,
        name: shortText,
        tech: z.string().max(2000),
        description: z.string().max(5000),
        link: shortText.optional(),
      }),
    )
    .max(30),
  skillGroups: z
    .array(z.object({ id: resumeItemId, category: shortText, skills: z.string().max(5000) }))
    .max(30),
  trainings: z
    .array(
      z.object({
        id: resumeItemId,
        course: shortText,
        provider: shortText,
        period: shortText,
        credential: shortText.optional(),
      }),
    )
    .max(30),
  languages: z
    .array(z.object({ id: resumeItemId, language: shortText, proficiency: shortText }))
    .max(30),
  colorTheme: z.enum(['navy', 'slate', 'green', 'cyan', 'red', 'amber', 'violet']),
  layoutStyle: z.enum(['professional', 'classic', 'modern', 'minimal', 'compact', 'terminal']),
  showPhoto: z.boolean(),
});

export const cloudResumeSchema = z.object({
  key: z.string().min(8).max(128),
  data: resumeDataSchema,
  updateToken: z
    .string()
    .regex(/^[a-f0-9]{64}$/)
    .optional(),
});

export const resumeKeySchema = z.object({ key: z.string().min(8).max(128) });
export const resumeDeleteSchema = resumeKeySchema.extend({
  updateToken: z.string().regex(/^[a-f0-9]{64}$/),
});
