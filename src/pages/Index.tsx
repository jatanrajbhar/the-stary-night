import Navbar from '@/components/Navbar';
import HeroSection from '@/components/HeroSection';
import AboutSection from '@/components/AboutSection';
import ExperienceSection from '@/components/ExperienceSection';
import ProjectsSection from '@/components/ProjectsSection';
import SkillsSection from '@/components/SkillsSection';
import ContactSection from '@/components/ContactSection';
import StarryBackground from '@/components/StarryBackground';
import ForestAmbience from '@/components/ForestAmbience';

export default function Index() {
  return (
    <div className="min-h-screen bg-transparent text-foreground relative">
      <StarryBackground />
      <ForestAmbience />
      {/* Mobile-only: dark vignette that protects center text from tree overlap */}
      <div
        className="md:hidden fixed inset-0 pointer-events-none"
        style={{
          zIndex: 6,
          background: 'radial-gradient(ellipse 55% 100% at 50% 50%, hsl(220 14% 4% / 0.72) 0%, transparent 100%)',
        }}
      />
      <div className="relative z-10">
        <Navbar />
        <HeroSection />
        <AboutSection />
        <ExperienceSection />
        <ProjectsSection />
        <SkillsSection />
        <ContactSection />
      </div>
    </div>
  );
}
