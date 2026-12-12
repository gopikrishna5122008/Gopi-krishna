/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { MotionConfig } from 'motion/react';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import MarqueeRibbon from './components/MarqueeRibbon';
import About from './components/About';
import Services from './components/Services';
import Portfolio from './components/Portfolio';
import WhyChooseMe from './components/WhyChooseMe';
import Contact from './components/Contact';
import Reviews from './components/Reviews';
import Footer from './components/Footer';
import VideoPreviewModal from './components/VideoPreviewModal';
import IntroSplash from './components/IntroSplash';
import OfflineIndicator from './components/OfflineIndicator';
import InstalledNotificationPrompt from './components/InstalledNotificationPrompt';
import { portfolioItems, type PortfolioItem } from './data/portfolio';

export default function App() {
  const [showIntro, setShowIntro] = useState<boolean>(true);
  const [selectedService, setSelectedService] = useState<string>('');
  const [activeProject, setActiveProject] = useState<PortfolioItem | null>(null);

  const handleSelectService = (serviceTitle: string) => {
    setSelectedService(serviceTitle);
    const contactEl = document.getElementById('contact');
    if (contactEl) {
      contactEl.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="studio-ambient-bg min-h-screen bg-[#070709] text-[#F4F4F6]">
        <IntroSplash isOpen={showIntro} onComplete={() => setShowIntro(false)} />
        <Navbar />
        <main>
          <Hero />
          <MarqueeRibbon />
          <About />
          <Services onSelectService={handleSelectService} />
          <Portfolio onOpenProject={setActiveProject} />
          <WhyChooseMe />
          <Contact selectedService={selectedService} />
          <Reviews />
        </main>
        <Footer onReplayIntro={() => setShowIntro(true)} />
        <VideoPreviewModal
          item={activeProject}
          items={portfolioItems}
          onSelectProject={setActiveProject}
          onClose={() => setActiveProject(null)}
        />
        <OfflineIndicator />
        <InstalledNotificationPrompt isIntroOpen={showIntro} />
      </div>
    </MotionConfig>
  );
}
