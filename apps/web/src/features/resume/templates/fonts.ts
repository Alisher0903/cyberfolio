import { Inter, JetBrains_Mono, Manrope, Source_Serif_4 } from 'next/font/google';

// Resume fonts are self-hosted by next/font and include Cyrillic, so Russian and
// Uzbek (Cyrillic) resumes render with the same typography as Latin ones.
// next/font needs literal options, so the subsets are repeated on purpose.
const sans = Inter({
  subsets: ['latin', 'latin-ext', 'cyrillic'],
  variable: '--rt-font-sans',
  display: 'swap',
});
const display = Manrope({
  subsets: ['latin', 'latin-ext', 'cyrillic'],
  variable: '--rt-font-display',
  display: 'swap',
});
const serif = Source_Serif_4({
  subsets: ['latin', 'latin-ext', 'cyrillic'],
  variable: '--rt-font-serif',
  display: 'swap',
});
const mono = JetBrains_Mono({
  subsets: ['latin', 'latin-ext', 'cyrillic'],
  variable: '--rt-font-mono',
  display: 'swap',
});

export const resumeFontVariables = [sans, display, serif, mono]
  .map((font) => font.variable)
  .join(' ');
