/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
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
import SettingsModal from './components/SettingsModal';
import LightThemeMotionLayer from './components/LightThemeMotionLayer';
import { type PortfolioItem } from './data/portfolio';
import { useSampleVideos, type RemoteSampleVideo } from './hooks/useSampleVideos';
import { useTheme } from './hooks/useTheme';
import { usePWAInstall } from './hooks/usePWAInstall';

export default function App() {
  const { theme, setTheme, toggleTheme } = useTheme();
  const { isStandalone } = usePWAInstall();
  const [showIntro, setShowIntro] = useState<boolean>(true);
  const [selectedService, setSelectedService] = useState<string>('');
  const [activeProject, setActiveProject] = useState<PortfolioItem | null>(null);
  const [studioModalOpen, setStudioModalOpen] = useState<boolean>(false);
  const [settingsModalOpen, setSettingsModalOpen] = useState<boolean>(false);
  const [editingSample, setEditingSample] = useState<RemoteSampleVideo | null>(null);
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
    updateSampleVideo,
    deleteSampleVideo,
  } = useSampleVideos();

  const userName = user?.displayName?.trim() || '';
  const userEmail = user?.email?.trim() || '';

  useEffect(() => {
    if (!isAuthorized) {
      setStudioModalOpen(false);
      setEditingSample(null);
    }
  }, [isAuthorized]);

  const openAddSampleModal = () => {
    setEditingSample(null);
    setStudioModalOpen(true);
  };

  const openEditSampleModal = (sample: RemoteSampleVideo) => {
    setEditingSample(sample);
    setStudioModalOpen(true);
  };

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
        <div className="studio-ambient-bg relative min-h-screen bg-[#070709] text-[#F4F4F6]">
          <LightThemeMotionLayer theme={theme} />
          <IntroSplash isOpen={showIntro} onComplete={() => setShowIntro(false)} />
          <Navbar
            user={user}
            authReady={authReady}
            isAuthorizedOwner={isAuthorized}
            theme={theme}
            onToggleTheme={toggleTheme}
            onOpenSettings={isStandalone ? () => setSettingsModalOpen(true) : undefined}
            onSignIn={signInOwner}
            onSignOut={signOutOwner}
            onOpenStudioManager={isAuthorized ? openAddSampleModal : undefined}
          />
          <main className="relative">
            <Hero />
            <MarqueeRibbon />
            <About />
            <Services onSelectService={handleSelectService} />
            <Portfolio
              items={allItems}
              categories={categories}
              userEmail={userEmail}
              isAuthorizedOwner={isAuthorized}
              onOpenStudioManager={isAuthorized ? openAddSampleModal : undefined}
              onEditSample={isAuthorized ? openEditSampleModal : undefined}
              onOpenProject={setActiveProject}
            />
            <WhyChooseMe />
            <Contact
              selectedService={selectedService}
              userName={userName}
              userEmail={userEmail}
            />
            <Reviews
              userName={userName}
              userEmail={userEmail}
              isAuthorizedOwner={isAuthorized}
            />
          </main>
          <Footer
            onReplayIntro={() => setShowIntro(true)}
            onOpenSettings={isStandalone ? () => setSettingsModalOpen(true) : undefined}
            isAuthorizedOwner={isAuthorized}
            onOpenStudioManager={isAuthorized ? openAddSampleModal : undefined}
          />
          <VideoPreviewModal
            item={activeProject}
            items={allItems}
            userName={userName}
            userEmail={userEmail}
            onSignIn={signInOwner}
            onSelectProject={setActiveProject}
            onClose={() => setActiveProject(null)}
          />
          {isStandalone && (
            <SettingsModal
              isOpen={settingsModalOpen}
              onClose={() => setSettingsModalOpen(false)}
              theme={theme}
              onChangeTheme={setTheme}
              user={user}
              authReady={authReady}
              onSignIn={signInOwner}
              onSignOut={signOutOwner}
            />
          )}
          {isAuthorized && (
            <StudioAdminModal
              isOpen={studioModalOpen}
              onClose={() => {
                setStudioModalOpen(false);
                setEditingSample(null);
              }}
              user={user}
              authReady={authReady}
              isAuthorized={isAuthorized}
              remoteItems={remoteItems}
              initialEditItem={editingSample}
              onSignIn={signInOwner}
              onSignOut={signOutOwner}
              onAddVideo={addSampleVideo}
              onUpdateVideo={updateSampleVideo}
              onDeleteVideo={deleteSampleVideo}
            />
          )}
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
