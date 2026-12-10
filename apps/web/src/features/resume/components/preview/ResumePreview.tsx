'use client';

import { Fragment, type CSSProperties, type ReactNode } from 'react';
import { type ResumeData, themeColors } from '@/store/resumeStore';
import { useI18n } from '@/lib/i18n/I18nProvider';
import { resumeFontVariables } from '../../templates/fonts';
import {
  normalizeLink,
  resumeTemplates,
  splitHighlights,
  splitSkills,
  type ResumeSectionKey,
} from '../../templates/templates';
import '../../templates/resume-templates.css';

interface Props {
  data: ResumeData;
  scale?: number;
  forExport?: boolean;
}

interface EntryProps {
  title: string;
  date?: ReactNode;
  subtitle?: ReactNode;
  children?: ReactNode;
}

function Entry({ title, date, subtitle, children }: EntryProps) {
  return (
    <article className="rt-entry">
      <div className="rt-entry-head">
        <h3 className="rt-entry-title">{title}</h3>
        {date ? <span className="rt-date">{date}</span> : null}
      </div>
      {subtitle ? <p className="rt-entry-sub">{subtitle}</p> : null}
      {children}
    </article>
  );
}

function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section className={`rt-section rt-section--${id}`}>
      <h2 className="rt-h2">
        <span>{title}</span>
      </h2>
      <div className="rt-section-body">{children}</div>
    </section>
  );
}

function ExternalLink({ value, label }: { value: string; label?: string }) {
  const href = normalizeLink(value);
  if (!href) return <>{label ?? value}</>;
  return (
    <a data-pdf-link href={href} target="_blank" rel="noopener noreferrer">
      {label ?? value}
    </a>
  );
}

export default function ResumePreview({ data, scale = 1, forExport = false }: Props) {
  const { t } = useI18n();
  const template = resumeTemplates[data.layoutStyle] ?? resumeTemplates.professional;
  const theme = themeColors[data.colorTheme] ?? themeColors.navy;

  const contactItems = [
    data.email && {
      key: 'email',
      node: (
        <a data-pdf-link href={`mailto:${data.email}`}>
          {data.email}
        </a>
      ),
    },
    data.phone && {
      key: 'tel',
      node: (
        <a data-pdf-link href={`tel:${data.phone.replace(/[^+\d]/g, '')}`}>
          {data.phone}
        </a>
      ),
    },
    data.location && { key: 'loc', node: <>{data.location}</> },
    data.website && { key: 'web', node: <ExternalLink value={data.website} /> },
    data.github && { key: 'github', node: <ExternalLink value={data.github} /> },
    data.linkedin && { key: 'linkedin', node: <ExternalLink value={data.linkedin} /> },
  ].filter(Boolean) as Array<{ key: string; node: ReactNode }>;

  const contactList =
    contactItems.length > 0 ? (
      <ul className="rt-contact">
        {contactItems.map((item) => (
          <li key={item.key} data-k={item.key}>
            {item.node}
          </li>
        ))}
      </ul>
    ) : null;

  const sections: Record<ResumeSectionKey, () => ReactNode> = {
    summary: () =>
      data.summary ? (
        <Section id="summary" title={t('resume.preview.summary')}>
          <p className="rt-summary">{data.summary}</p>
        </Section>
      ) : null,

    contact: () =>
      contactList ? (
        <Section id="contact" title={t('resume.preview.contact')}>
          {contactList}
        </Section>
      ) : null,

    experience: () =>
      data.work.length > 0 ? (
        <Section id="experience" title={t('resume.preview.experience')}>
          {data.work.map((work) => {
            const highlights = splitHighlights(work.highlights);
            return (
              <Entry
                key={work.id}
                title={work.role || 'Role'}
                date={work.period}
                subtitle={work.company || 'Company'}
              >
                {work.description ? <p className="rt-desc">{work.description}</p> : null}
                {highlights.length > 0 ? (
                  <ul className="rt-bullets">
                    {highlights.map((item, index) => (
                      <li key={index}>{item}</li>
                    ))}
                  </ul>
                ) : null}
              </Entry>
            );
          })}
        </Section>
      ) : null,

    projects: () =>
      data.projects.length > 0 ? (
        <Section id="projects" title={t('resume.preview.projects')}>
          {data.projects.map((project) => (
            <Entry
              key={project.id}
              title={project.name || 'Project'}
              date={project.link ? <ExternalLink value={project.link} /> : undefined}
              subtitle={project.tech ? <span className="rt-tech">{project.tech}</span> : undefined}
            >
              {project.description ? <p className="rt-desc">{project.description}</p> : null}
            </Entry>
          ))}
        </Section>
      ) : null,

    training: () =>
      data.trainings.length > 0 ? (
        <Section id="training" title={t('resume.preview.training')}>
          {data.trainings.map((training) => (
            <Entry
              key={training.id}
              title={training.course || 'Course / Program'}
              date={training.period}
              subtitle={
                training.provider || training.credential ? (
                  <>
                    {training.provider}
                    {training.credential ? (
                      <span className="rt-credential">
                        {/^https?:\/\//i.test(training.credential) ? (
                          <ExternalLink value={training.credential} label="Credential ↗" />
                        ) : (
                          training.credential
                        )}
                      </span>
                    ) : null}
                  </>
                ) : undefined
              }
            />
          ))}
        </Section>
      ) : null,

    education: () =>
      data.education.length > 0 ? (
        <Section id="education" title={t('resume.preview.education')}>
          {data.education.map((education) => (
            <Entry
              key={education.id}
              title={education.degree || 'Degree'}
              date={education.year}
              subtitle={
                <>
                  {education.school}
                  {education.gpa ? <span className="rt-gpa">GPA {education.gpa}</span> : null}
                </>
              }
            />
          ))}
        </Section>
      ) : null,

    skills: () =>
      data.skillGroups.length > 0 ? (
        <Section id="skills" title={t('resume.preview.skills')}>
          <div className="rt-skills">
            {data.skillGroups.map((group) => (
              <div key={group.id} className="rt-skill-row">
                {group.category ? <span className="rt-skill-cat">{group.category}</span> : null}
                <span className="rt-skill-list">
                  {splitSkills(group.skills).map((skill, index) => (
                    <span key={index} className="rt-skill">
                      {skill}
                    </span>
                  ))}
                </span>
              </div>
            ))}
          </div>
        </Section>
      ) : null,

    languages: () =>
      data.languages.length > 0 ? (
        <Section id="languages" title={t('resume.preview.languages')}>
          <ul className="rt-languages">
            {data.languages.map((item) => (
              <li key={item.id}>
                <span className="rt-lang">{item.language || 'Language'}</span>
                {item.proficiency ? <span className="rt-level">{item.proficiency}</span> : null}
              </li>
            ))}
          </ul>
        </Section>
      ) : null,
  };

  const renderSections = (keys: ResumeSectionKey[]) =>
    keys.map((key) => <Fragment key={key}>{sections[key]()}</Fragment>);

  const style = {
    '--rt-accent': template.monochrome ? '#1b1f24' : theme.primary,
    '--rt-soft': template.monochrome ? '#f3f4f6' : theme.soft,
    '--rt-neon': theme.neon,
    transform: forExport ? 'none' : `scale(${scale})`,
  } as CSSProperties;

  const fileName = `${(data.name || 'resume').toLowerCase().replace(/\s+/g, '_')}.pdf`;

  return (
    <div
      id="resume-preview"
      className={`rt rt-${data.layoutStyle} ${resumeFontVariables}${forExport ? '' : ' rt-screen'}`}
      style={style}
    >
      <header className="rt-header">
        <div className="rt-identity">
          <h1 className="rt-name">{data.name || 'Your Name'}</h1>
          {data.title ? <p className="rt-title">{data.title}</p> : null}
        </div>
        {template.contactInSide ? null : contactList}
      </header>

      <div className="rt-body">
        <div className="rt-main">{renderSections(template.main)}</div>
        {template.layout === 'split' ? (
          <aside className="rt-side">{renderSections(template.side)}</aside>
        ) : null}
      </div>

      {data.layoutStyle === 'terminal' ? (
        <footer className="rt-footer" aria-hidden="true">
          <span>{fileName}</span>
          <span className="rt-footer-status">● ready</span>
        </footer>
      ) : null}
    </div>
  );
}
