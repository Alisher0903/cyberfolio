import type { Metadata, Viewport } from 'next';
import './globals.css';
import { LOCALE_META, translate } from '@alisherdev/shared';
import CustomCursorWrapper from '@/components/layout/CustomCursorWrapper';
import PageProgressBar from '@/components/layout/PageProgressBar';
import ScrollProgressBar from '@/components/layout/ScrollProgressBar';
import ToTopButton from '@/components/layout/ToTopButton';
import { I18nProvider } from '@/lib/i18n/I18nProvider';
import { getRequestLocale } from '@/lib/i18n/server';
import SectionNavigation from '@/components/layout/SectionNavigation';
import { siteConfig } from '@/config/site';

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#050A0E',
};

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getRequestLocale();
  return {
    metadataBase: new URL(siteConfig.url),
    title: {
      default: siteConfig.title,
      template: `%s | ${siteConfig.name}`,
    },
    description: siteConfig.description,
    keywords: [
      'frontend engineer',
      'penetration tester',
      'web application security',
      'React',
      'Next.js',
      'TypeScript',
      'OWASP Top 10',
      'Tashkent',
      'Uzbekistan',
    ],
    authors: [{ name: siteConfig.name, url: siteConfig.url }],
    creator: siteConfig.name,
    openGraph: {
      type: 'website',
      locale: LOCALE_META[locale].ogLocale,
      url: siteConfig.url,
      siteName: siteConfig.siteName,
      title: siteConfig.title,
      description: siteConfig.description,
    },
    twitter: {
      card: 'summary_large_image',
      title: siteConfig.title,
      description: siteConfig.description,
      creator: '@ascyber777',
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        'max-video-preview': -1,
        'max-image-preview': 'large',
      },
    },
    icons: {
      icon: [
        { url: '/favicon.ico', sizes: '48x48' },
        { url: '/icon.svg', type: 'image/svg+xml' },
      ],
      apple: '/apple-touch-icon.png',
    },
  };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const locale = await getRequestLocale();
  return (
    <html lang={LOCALE_META[locale].htmlLang} className="scroll-smooth">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              '@context': 'https://schema.org',
              '@type': 'Person',
              name: siteConfig.name,
              url: siteConfig.url,
              jobTitle: siteConfig.jobTitle,
              knowsAbout: [
                'Frontend development',
                'React',
                'Next.js',
                'TypeScript',
                'Web application security',
                'Penetration testing',
              ],
              address: {
                '@type': 'PostalAddress',
                addressLocality: 'Tashkent',
                addressCountry: 'UZ',
              },
              sameAs: [siteConfig.github, siteConfig.linkedin, siteConfig.twitter],
              email: siteConfig.email,
            }),
          }}
        />
      </head>
      <body>
        <PageProgressBar />
        <ScrollProgressBar />

        {/* Global custom cursor — renders on ALL pages */}
        <CustomCursorWrapper />

        {/* Scanline effect — global */}
        <div className="scanline" aria-hidden="true" />

        {/* Skip to main content — a11y */}
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[9999] focus:px-4 focus:py-2 focus:rounded focus:font-mono focus:text-sm"
          style={{ backgroundColor: '#00FF87', color: '#050A0E' }}
        >
          {translate(locale, 'common.skipToContent')}
        </a>

        <I18nProvider initialLocale={locale}>
          <SectionNavigation />
          {children}
          <ToTopButton />
        </I18nProvider>
      </body>
    </html>
  );
}
