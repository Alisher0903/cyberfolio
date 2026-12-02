import type { Metadata } from 'next';
import { Suspense } from 'react';
import { translate } from '@alisherdev/shared';
import { getRequestLocale } from '@/lib/i18n/server';
import LibraryClient from './LibraryClient';

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getRequestLocale();
  return {
    title: translate(locale, 'library.title'),
    description: translate(locale, 'library.description'),
    alternates: { canonical: '/library' },
  };
}

export default function LibraryPage() {
  return (
    <Suspense>
      <LibraryClient />
    </Suspense>
  );
}
