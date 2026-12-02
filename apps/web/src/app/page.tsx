import Navbar from '@/components/layout/Navbar';
import Hero from '@/components/sections/Hero';
import About from '@/components/sections/About';
import Projects from '@/components/sections/Projects';
import Skills from '@/components/sections/Skills';
import Contact from '@/components/sections/Contact';
import SecurityLibrary from '@/components/sections/SecurityLibrary';
import { PortfolioDataProvider } from '@/features/portfolio/PortfolioDataProvider';
import HomeReady from '@/components/layout/HomeReady';
import Services from '@/components/sections/Services';

export default function Home() {
  return (
    <PortfolioDataProvider>
      <Navbar />
      <HomeReady />
      <main id="main-content" tabIndex={-1}>
        <Hero />
        <About />
        <Projects />
        <Skills />
        <Services />
        <SecurityLibrary />
        <Contact />
      </main>
    </PortfolioDataProvider>
  );
}
