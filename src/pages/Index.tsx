import Navbar from '@/components/Navbar';
import HeroSection from '@/components/HeroSection';
import AboutSection from '@/components/AboutSection';
import ExperienceSection from '@/components/ExperienceSection';
import ProjectsSection from '@/components/ProjectsSection';
import SkillsSection from '@/components/SkillsSection';
import ContactSection from '@/components/ContactSection';
import StarryBackground from '@/components/StarryBackground';
import SpaceVisitors from '@/components/SpaceVisitors';

export default function Index() {
  return (
    <div className="min-h-screen bg-transparent text-foreground relative">
      <StarryBackground />
      <SpaceVisitors />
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
