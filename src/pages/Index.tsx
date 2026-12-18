import { MotionConfig } from 'framer-motion';
import Navbar from '@/components/Navbar';
import HeroSection from '@/components/HeroSection';
import AboutSection from '@/components/AboutSection';
import ExperienceSection from '@/components/ExperienceSection';
import ProjectsSection from '@/components/ProjectsSection';
import SkillsSection from '@/components/SkillsSection';
import BackgroundSection from '@/components/BackgroundSection';
import ContactSection from '@/components/ContactSection';
import PaintedSky from '@/components/PaintedSky';
import SpaceVisitors from '@/components/SpaceVisitors';

export default function Index() {
  return (
    <MotionConfig reducedMotion="user">
      <div id="top" className="relative min-h-screen text-foreground">
        <PaintedSky />
        <SpaceVisitors />
        <div className="relative z-10">
          <Navbar />
          <main>
            <HeroSection />
            <AboutSection />
            <ExperienceSection />
            <ProjectsSection />
            <SkillsSection />
            <BackgroundSection />
            <ContactSection />
          </main>
          <footer className="relative bg-background">
            <div className="mx-auto flex max-w-6xl flex-wrap justify-between gap-x-8 gap-y-2 px-5 py-8 text-base text-muted-foreground sm:px-8">
              <span>© 2026 Jatan Rajbhar</span>
              <span>Mumbai, India</span>
            </div>
          </footer>
        </div>
      </div>
    </MotionConfig>
  );
}
