export const siteConfig = {
  name: 'Alisher Sodiqov',
  siteName: 'Alisher Sodiqov Portfolio',
  jobTitle: 'Frontend Engineer & Junior Penetration Tester',
  title: 'Alisher Sodiqov | Frontend Engineer & Junior Penetration Tester',
  description:
    'Frontend engineer building React, Next.js and TypeScript web apps, and junior penetration tester with documented hands-on labs in web, network and infrastructure security. Based in Tashkent.',
  // Must match the domain Vercel serves as primary (apex currently redirects to www).
  url: (process.env.NEXT_PUBLIC_SITE_URL || 'https://www.alisherdev.uz').replace(/\/$/, ''),
  locale: 'en_US',
  email: 'info@alisherdev.uz',
  phone: '+998 (90) 880-03-13',
  github: 'https://github.com/Alisher0903',
  linkedin: 'https://www.linkedin.com/in/alisher-sodiqov',
  twitter: 'https://x.com/ascyber777',
  telegram: 'https://t.me/Sodiqov_Alisher',
  instagram: 'https://www.instagram.com/al1sher_o9o3',
} as const;
