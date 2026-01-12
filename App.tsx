import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import Header from './components/Header';
import Footer from './components/Footer';
import FloatingParticles from './components/FloatingParticles';
import SystemFrame from './components/SystemFrame';
import LearningDashboard from './components/LearningDashboard';
import ModuleView from './components/ModuleView';
import AIAssistant from './components/AIAssistant';
import DossierView from './components/DossierView';
import NeuralArchiveView from './components/NeuralArchiveView';
import RoadmapView from './components/RoadmapView';
import AdminConsole from './components/AdminConsole';
import CommsView from './components/CommsView';
import EchoBotMascot from './components/EchoBotMascot';
import CinematicIntro from './components/CinematicIntro';
import { DemoId, ActiveView } from './types';
import { useUser } from './contexts/UserContext';
import { COURSE_MODULES } from './constants';
import { AnimatePresence, motion } from 'framer-motion';
import { useNotification } from './contexts/NotificationContext';
import AchievementToast from './components/AchievementToast';
import { useSettings } from './contexts/SettingsContext';
import { useSound } from './contexts/SoundContext';
import { useAIAssistant } from './contexts/AIAssistantContext';
import { useAudioPlayer } from './contexts/AudioPlayerContext';
import { NarrationService } from './utils/narrationService';
import { FullScreenIcon } from './components/Icons';

const RightSideMascot: React.FC = () => {
  const { isOpen, setIsOpen, isThinking } = useAIAssistant();
  const { playClick, playNeuralPulse } = useSound();
  const isMobile = typeof window !== 'undefined' ? window.innerWidth < 1024 : false;

  return (
    <motion.div
      className="fixed top-1/2 -translate-y-1/2 z-[550] pointer-events-auto cursor-pointer"
      initial={{ right: -100 }}
      animate={{ 
        right: isOpen && !isMobile ? 480 + 20 : 20,
        scale: isOpen ? 1.1 : 1
      }}
      transition={{ type: 'spring', stiffness: 200, damping: 25 }}
    >
      <motion.div 
        className="relative group"
        whileHover={{ scale: 1.1 }}
        onClick={() => { playClick(); playNeuralPulse(); setIsOpen(!isOpen); }}
      >
          {/* Orbital Status Ring */}
          <svg className="absolute -inset-4 w-[112px] h-[112px] pointer-events-none" viewBox="0 0 100 100">
            <motion.circle 
                cx="50" cy="50" r="48" 
                stroke="var(--gold)" 
                strokeWidth="1" 
                fill="none" 
                strokeDasharray="4 12"
                animate={{ rotate: 360 }}
                transition={{ duration: isThinking ? 3 : 15, repeat: Infinity, ease: "linear" }}
                opacity={isOpen ? 0.6 : 0.15}
            />
            <motion.circle 
                cx="50" cy="50" r="44" 
                stroke="white" 
                strokeWidth="0.5" 
                fill="none" 
                strokeDasharray="1 8"
                animate={{ rotate: -360 }}
                transition={{ duration: isThinking ? 5 : 25, repeat: Infinity, ease: "linear" }}
                opacity={0.1}
            />
          </svg>

          {/* Magnetic Aura */}
          <motion.div 
            className="absolute -inset-8 bg-[var(--gold)]/5 blur-3xl rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
            animate={isThinking ? { opacity: [0.1, 0.3, 0.1] } : {}}
          />

          <EchoBotMascot size={80} isThinking={isThinking || isOpen} isSpeaking={isThinking} />

          {/* AI Status Tag */}
          <AnimatePresence>
            {!isOpen && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.5, x: 20 }}
                animate={{ opacity: 1, scale: 1, x: 0 }}
                exit={{ opacity: 0, scale: 0.5, x: 20 }}
                className="absolute -top-1 -right-1 w-7 h-7 bg-[var(--gold)] text-black rounded-xl flex items-center justify-center font-black text-[10px] border-4 border-[#0a0a0a] shadow-lg"
              >
                AI
              </motion.div>
            )}
          </AnimatePresence>
      </motion.div>
    </motion.div>
  );
};

const App: React.FC = () => {
  const [showIntro, setShowIntro] = useState(true);
  const [activeView, setActiveView] = useState<ActiveView>('dashboard');
  const [activeModuleId, setActiveModuleId] = useState<DemoId | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  
  const { userProfile, resetProgress, setLastActiveModule, updateProfile } = useUser();
  const { notifications, removeNotification } = useNotification();
  const { settings } = useSettings();
  const { isOpen: isAIOpen } = useAIAssistant();
  const { playSystemTrackForView } = useAudioPlayer();

  useEffect(() => {
    const handleInteraction = () => {
        NarrationService.resume().catch(() => {});
        window.removeEventListener('click', handleInteraction);
        window.removeEventListener('keydown', handleInteraction);
        window.removeEventListener('touchstart', handleInteraction);
    };

    window.addEventListener('click', handleInteraction);
    window.addEventListener('keydown', handleInteraction);
    window.addEventListener('touchstart', handleInteraction);

    return () => {
        window.removeEventListener('click', handleInteraction);
        window.removeEventListener('keydown', handleInteraction);
        window.removeEventListener('touchstart', handleInteraction);
    };
  }, []);

  useEffect(() => {
    const update = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    update();
    document.addEventListener('fullscreenchange', update);
    return () => document.removeEventListener('fullscreenchange', update);
  }, []);

  const toggleFullscreen = useCallback(async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch (e) {
    }
  }, []);
  
  const isMobile = typeof window !== 'undefined' ? window.innerWidth < 1024 : false;
  const lastInteractionRef = useRef<number>(Date.now());

  useEffect(() => {
    const theme = userProfile?.theme || 'Classic';
    document.documentElement.setAttribute('data-theme', theme);
  }, [userProfile?.theme]);

  // Background Music: start at intro and continue through app
  useEffect(() => {
      playSystemTrackForView(showIntro ? 'startup' : activeView);
  }, [activeView, showIntro, playSystemTrackForView]);

  // Interaction Monitor for Auto-Advance Failsafe
  useEffect(() => {
      const updateInteraction = () => { lastInteractionRef.current = Date.now(); };
      window.addEventListener('mousedown', updateInteraction);
      window.addEventListener('keydown', updateInteraction);
      return () => {
          window.removeEventListener('mousedown', updateInteraction);
          window.removeEventListener('keydown', updateInteraction);
      };
  }, []);

  // AUTO-ADVANCE LOGIC
  useEffect(() => {
      if (!settings.autoAdvanceEnabled || showIntro) return;

      const timer = setInterval(() => {
          // Skip auto-advance if user is actively interacting (within last 5s)
          if (Date.now() - lastInteractionRef.current < 5000) return;

          const viewSequence: ActiveView[] = ['dashboard', 'module', 'archive', 'dossier', 'comms'];
          const currentIndex = viewSequence.indexOf(activeView);
          let nextIndex = (currentIndex + 1) % viewSequence.length;
          let nextView = viewSequence[nextIndex];

          if (nextView === 'module') {
              // Pick a random module or cycle through them
              const randomModule = COURSE_MODULES[Math.floor(Math.random() * COURSE_MODULES.length)];
              setActiveModuleId(randomModule.id);
          } else {
              setActiveModuleId(null);
          }
          
          setActiveView(nextView);
      }, settings.autoAdvanceInterval * 1000);

      return () => clearInterval(timer);
  }, [settings.autoAdvanceEnabled, settings.autoAdvanceInterval, activeView, showIntro]);

  const handleModuleClick = useCallback((moduleId: DemoId) => {
    setActiveModuleId(moduleId);
    setActiveView('module');
    setLastActiveModule(moduleId);
  }, [setLastActiveModule]);

  const handleNavigate = (newModuleId: DemoId) => {
    setActiveModuleId(newModuleId);
    setActiveView('module');
    setLastActiveModule(newModuleId);
  };

  const handleCloseModule = useCallback(() => {
    if (activeModuleId) {
      setLastActiveModule(activeModuleId);
    }
    setActiveModuleId(null);
    setActiveView('dashboard');
  }, [activeModuleId, setLastActiveModule]);

  const handleAdminAccess = () => {
      updateProfile({ isAdmin: true });
      setActiveView('admin');
  };

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        if (activeView !== 'dashboard') {
            handleCloseModule();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeView, handleCloseModule]);

  const activeModule = useMemo(() => {
    if (!activeModuleId) return null;
    return COURSE_MODULES.find(m => m.id === activeModuleId) || null;
  }, [activeModuleId]);

  return (
    <div className="bg-[#0a0a0a] text-white min-h-screen flex flex-col relative overflow-hidden">
      <button
        onClick={toggleFullscreen}
        className="fixed top-4 left-4 z-[1200] w-11 h-11 rounded-full bg-black/60 border border-white/10 hover:border-[var(--gold)]/40 text-white/70 hover:text-white flex items-center justify-center backdrop-blur-md transition-colors"
        aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
      >
        <FullScreenIcon className="w-5 h-5" />
      </button>
      {settings.animationsEnabled && <FloatingParticles />}
      
      <AnimatePresence mode="wait">
        {showIntro ? (
          <CinematicIntro key="intro" onComplete={() => setShowIntro(false)} />
        ) : (
          <motion.div 
            key="app-shell"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex flex-col min-h-screen relative w-full"
          >
            <SystemFrame onAdminRequest={handleAdminAccess} />
            
            {/* Main Application Layer */}
            <motion.div 
              animate={{ 
                paddingRight: isAIOpen && !isMobile ? '480px' : '0px'
              }}
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
              className="flex flex-col min-h-screen relative transition-all duration-500 w-full"
            >
              <Header 
                  onDashboardClick={() => { setActiveView('dashboard'); setActiveModuleId(null); }} 
                  onDossierClick={() => setActiveView('dossier')}
                  onArchiveClick={() => setActiveView('archive')}
                  onCommsClick={() => setActiveView('comms')}
                  onRoadmapClick={() => setActiveView('roadmap')}
                  activeView={activeView}
                  userProfile={userProfile} 
                  onResetProgress={resetProgress} 
                  onModuleClick={handleModuleClick}
              />

              <main className="flex-grow relative z-10 w-full">
                  <AnimatePresence mode="wait">
                      {activeView === 'module' && activeModuleId && (
                          <motion.div
                              key={`module-${activeModuleId}`}
                              initial={{ opacity: 0, y: 20 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0, y: -20 }}
                              className="h-full"
                          >
                              <ModuleView 
                                  moduleId={activeModuleId} 
                                  onClose={handleCloseModule} 
                                  onNavigate={handleNavigate}
                              />
                          </motion.div>
                      )}

                      {activeView === 'dashboard' && (
                          <motion.div
                              key="dashboard"
                              initial={{ opacity: 0, x: -20 }}
                              animate={{ opacity: 1, x: 0 }}
                              exit={{ opacity: 0, x: 20 }}
                              className="h-full"
                          >
                              <LearningDashboard 
                                  onModuleClick={handleModuleClick} 
                                  onRoadmapClick={() => setActiveView('roadmap')}
                                  userProfile={userProfile} 
                              />
                          </motion.div>
                      )}

                      {activeView === 'roadmap' && (
                          <motion.div
                              key="roadmap"
                              initial={{ opacity: 0, scale: 0.95 }}
                              animate={{ opacity: 1, scale: 1 }}
                              exit={{ opacity: 0, scale: 1.05 }}
                              className="h-full"
                          >
                              <RoadmapView 
                                  onClose={() => setActiveView('dashboard')} 
                                  onModuleClick={handleModuleClick}
                              />
                          </motion.div>
                      )}

                      {activeView === 'dossier' && (
                          <motion.div
                              key="dossier"
                              initial={{ opacity: 0, scale: 0.95 }}
                              animate={{ opacity: 1, scale: 1 }}
                              exit={{ opacity: 0, scale: 1.05 }}
                              className="h-full"
                          >
                              <DossierView onClose={() => setActiveView('dashboard')} />
                          </motion.div>
                      )}

                      {activeView === 'archive' && (
                          <motion.div
                              key="archive"
                              initial={{ opacity: 0, y: 40 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0, y: -40 }}
                              className="h-full"
                          >
                              <NeuralArchiveView onClose={() => setActiveView('dashboard')} />
                          </motion.div>
                      )}

                      {activeView === 'comms' && (
                          <motion.div
                              key="comms"
                              initial={{ opacity: 0, y: 50, rotateX: 10 }}
                              animate={{ opacity: 1, y: 0, rotateX: 0 }}
                              exit={{ opacity: 0, y: -50, rotateX: -10 }}
                              className="h-full"
                          >
                              <CommsView onClose={() => setActiveView('dashboard')} />
                          </motion.div>
                      )}

                      {activeView === 'admin' && (
                          <motion.div
                              key="admin"
                              initial={{ opacity: 0, y: 100 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0, y: 100 }}
                              className="h-full"
                          >
                              <AdminConsole onClose={() => setActiveView('dashboard')} />
                          </motion.div>
                      )}
                  </AnimatePresence>
              </main>

              {activeView === 'dashboard' && <Footer />}
            </motion.div>

            {/* Harvey Sidebar/Drawer Layer */}
            <AIAssistant activeModule={activeModule} />

            {/* Global Right-Anchored Mascot HUD */}
            {!showIntro && <RightSideMascot />}

            {/* Notifications Layer */}
            <div className="fixed bottom-6 left-6 z-[600] space-y-4 pointer-events-none">
              <AnimatePresence>
                {notifications.map(notification => (
                  <div key={notification.id} className="pointer-events-auto">
                    <AchievementToast
                      achievement={notification.achievement}
                      onRemove={() => removeNotification(notification.id)}
                    />
                  </div>
                ))}
              </AnimatePresence>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default App;
