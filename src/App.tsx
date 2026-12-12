/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { MotionConfig } from 'motion/react';
import ErrorBoundary from './components/ErrorBoundary';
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
import InstalledGoogleSignInPrompt from './components/InstalledGoogleSignInPrompt';
import StudioAdminModal from './components/StudioAdminModal';
import { type PortfolioItem } from './data/portfolio';
import { useSampleVideos } from './hooks/useSampleVideos';

export default function App() {
  const [showIntro, setShowIntro] = useState<boolean>(true);
  const [selectedService, setSelectedService] = useState<string>('');
  const [activeProject, setActiveProject] = useState<PortfolioItem | null>(null);
  const [studioModalOpen, setStudioModalOpen] = useState<boolean>(false);
  const [notificationPromptVisible, setNotificationPromptVisible] = useState<boolean>(false);

  const {
    user,
    authReady,
    isAuthorized,
    remoteItems,
    allItems,
    categories,
    signInOwner,
    signOutOwner,
    addSampleVideo,
    deleteSampleVideo,
  } = useSampleVideos();

  const userName = user?.displayName?.trim() || '';
  const userEmail = user?.email?.trim() || '';

  const handleSelectService = (serviceTitle: string) => {
    setSelectedService(serviceTitle);
    const contactEl = document.getElementById('contact');
    if (contactEl) {
      contactEl.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <ErrorBoundary>
      <MotionConfig reducedMotion="user">
        <div className="studio-ambient-bg min-h-screen bg-[#070709] text-[#F4F4F6]">
          <IntroSplash isOpen={showIntro} onComplete={() => setShowIntro(false)} />
          <Navbar
            user={user}
            authReady={authReady}
            isAuthorizedOwner={isAuthorized}
            onSignIn={signInOwner}
            onSignOut={signOutOwner}
            onOpenStudioManager={() => setStudioModalOpen(true)}
          />
          <main>
            <Hero />
            <MarqueeRibbon />
            <About />
            <Services onSelectService={handleSelectService} />
            <Portfolio
              items={allItems}
              categories={categories}
              isAuthorizedOwner={isAuthorized}
              onOpenStudioManager={() => setStudioModalOpen(true)}
              onOpenProject={setActiveProject}
            />
            <WhyChooseMe />
            <Contact
              selectedService={selectedService}
              userName={userName}
              userEmail={userEmail}
            />
            <Reviews userName={userName} userEmail={userEmail} />
          </main>
          <Footer
            onReplayIntro={() => setShowIntro(true)}
            isAuthorizedOwner={isAuthorized}
            onOpenStudioManager={() => setStudioModalOpen(true)}
          />
          <VideoPreviewModal
            item={activeProject}
            items={allItems}
            userName={userName}
            userEmail={userEmail}
            onSelectProject={setActiveProject}
            onClose={() => setActiveProject(null)}
          />
          <StudioAdminModal
            isOpen={studioModalOpen}
            onClose={() => setStudioModalOpen(false)}
            user={user}
            authReady={authReady}
            isAuthorized={isAuthorized}
            remoteItems={remoteItems}
            onSignIn={signInOwner}
            onSignOut={signOutOwner}
            onAddVideo={addSampleVideo}
            onDeleteVideo={deleteSampleVideo}
          />
          <OfflineIndicator />
          <InstalledNotificationPrompt
            isIntroOpen={showIntro}
            onVisibilityChange={setNotificationPromptVisible}
          />
          <InstalledGoogleSignInPrompt
            isIntroOpen={showIntro}
            user={user}
            authReady={authReady}
            hasActiveNotificationPrompt={notificationPromptVisible}
            onSignIn={signInOwner}
          />
        </div>
      </MotionConfig>
    </ErrorBoundary>
  );
}
