import React, { useState, useEffect } from 'react';
import { NarrationService } from '../../utils/narrationService';
import { getCachedAudio } from '../../utils/db';
import { motion, AnimatePresence } from 'framer-motion';
import NarrativeTerminal from '../NarrativeTerminal';
import LectureManager from '../LectureManager';
import { SpeakerWaveIcon, BrainIcon, ListBulletIcon } from '../Icons';
import { useUser } from '../../contexts/UserContext';

const SpeakerIcon: React.FC<React.SVGProps<SVGSVGElement> & { isNarrating: boolean }> = ({ isNarrating, ...props }) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" {...props}>
        {isNarrating ? (
            <path strokeLinecap="round" strokeLinejoin="round" d="M17.25 9.75L19.5 12m0 0l2.25 2.25M19.5 12l2.25-2.25M19.5 12l-2.25 2.25M12 21.75l-3.75-3.75H4.5a1.5 1.5 0 01-1.5-1.5V7.5a1.5 1.5 0 011.5-1.5h3.75l3.75-3.75M12.75 6.375v9.25" />
        ) : (
            <path strokeLinecap="round" strokeLinejoin="round" d="M19.114 5.636a9 9 0 010 12.728M16.463 8.288a5.25 5.25 0 010 7.424M6.75 8.25l4.72-4.72a.75.75 0 011.28.53v15.88a.75.75 0 01-1.28.53l-4.72-4.72H4.51c-.88 0-1.704-.507-1.938-1.354A9.01 9.01 0 012.25 12c0-.83.112-1.633.322-2.396C2.806 8.756 3.63 8.25 4.51 8.25H6.75z" />
        )}
    </svg>
);

interface DemoSectionProps {
  title: string;
  description: string;
  children?: React.ReactNode;
}

const DemoSection: React.FC<DemoSectionProps> = ({ title, description, children }) => {
  const { addToVault } = useUser();
  const [isNarrating, setIsNarrating] = useState(false);
  const [status, setStatus] = useState<string | null>(null); 
  const [error, setError] = useState<string | null>(null);
  const [isThrottled, setIsThrottled] = useState(false);
  const [showCinematic, setShowCinematic] = useState(false);
  const [showLecture, setShowLecture] = useState(false);

  useEffect(() => {
    const checkThrottle = setInterval(() => {
        setIsThrottled(NarrationService.isThrottled());
    }, 1000);
    return () => clearInterval(checkThrottle);
  }, []);

  const handleNarration = async () => {
      if (isNarrating) {
          NarrationService.stopAll();
          setIsNarrating(false);
          setStatus(null);
          return;
      }

      if (NarrationService.isThrottled()) {
          setError("Bandwidth exhausted. Standby.");
          setTimeout(() => setError(null), 5000);
          return;
      }

      setIsNarrating(true);
      setError(null);
      
      try {
          const { audioKey } = NarrationService.getCacheKeys(title, description);
          const cachedAudio = await getCachedAudio(audioKey);

          if (cachedAudio) {
              setStatus("Syncing...");
              await NarrationService.playBase64(cachedAudio, () => {
                  setIsNarrating(false);
                  setStatus(null);
              });
              return;
          }

          setStatus("Linking...");
          const result = await NarrationService.sync(title, description);
          
          if (result.status === 'generated' || result.status === 'cached') {
              const freshAudio = await getCachedAudio(audioKey);
              if (freshAudio) {
                  setStatus("Transmitting...");
                  await NarrationService.playBase64(freshAudio, () => {
                      setIsNarrating(false);
                      setStatus(null);
                  });
              }
          }
      } catch (err: any) {
          setIsNarrating(false);
          setStatus(null);
          setError("Link error.");
          setTimeout(() => setError(null), 5000);
      }
  };

  const emojiRegex = /^\p{Emoji_Presentation}/u;
  const match = title.match(emojiRegex);
  const icon = match ? match[0] : null;
  const restOfTitle = icon ? title.substring(icon.length).trim() : title;

  return (
    <div className="group relative bg-[#0a0a0c] border border-white/10 rounded-3xl overflow-hidden transition-all duration-300">
      <div className="p-6 sm:p-8 pb-4 relative z-10 bg-gradient-to-b from-white/[0.02] to-transparent">
          <div className="flex flex-col sm:flex-row justify-between items-start gap-4 mb-4">
            <h3 className="text-xl sm:text-2xl font-black flex items-center gap-3 uppercase tracking-tighter leading-tight">
                {icon && <span className="text-2xl filter drop-shadow-lg shrink-0">{icon}</span>}
                <span className="text-white group-hover:text-[var(--gold)] transition-colors duration-500 min-w-0 break-words">{restOfTitle}</span>
            </h3>
            
            <div className="flex flex-col items-end gap-2 shrink-0 self-end sm:self-start">
                <div className="flex items-center gap-2">
                    <button 
                        onClick={() => setShowLecture(true)}
                        className="flex items-center gap-2 px-3 py-2 rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 text-[9px] font-black uppercase tracking-widest hover:bg-cyan-500/20 transition-all"
                    >
                        <ListBulletIcon className="w-3.5 h-3.5" />
                        Tactical Lecture
                    </button>
                    <button 
                        onClick={() => setShowCinematic(true)}
                        className="flex items-center gap-2 px-3 py-2 rounded-xl bg-[var(--gold)]/10 text-[var(--gold)] border border-[var(--gold)]/20 text-[9px] font-black uppercase tracking-widest hover:bg-[var(--gold)]/20 transition-all"
                    >
                        <BrainIcon className="w-3.5 h-3.5" />
                        Experience Story
                    </button>
                    <button 
                        onClick={handleNarration} 
                        className={`flex items-center gap-2 px-4 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest border transition-all duration-300 ${
                            isNarrating 
                                ? 'bg-red-500/20 text-red-300 border-red-500/30' 
                                : isThrottled 
                                    ? 'bg-white/5 text-white/20 border-white/5 cursor-not-allowed'
                                    : 'bg-white/5 text-white/50 border-white/10 hover:text-white hover:border-[var(--gold)]/40'
                        }`}
                    >
                        <SpeakerIcon isNarrating={isNarrating} className="w-3.5 h-3.5" />
                        <span>{isNarrating ? 'Abort' : 'Brief'}</span>
                    </button>
                </div>
            </div>
          </div>
          
          <p className="text-white/40 text-xs sm:text-sm leading-relaxed max-w-4xl font-medium italic">
            "{description}"
          </p>
      </div>

      <AnimatePresence>
          {showLecture && (
              <LectureManager 
                  title={restOfTitle} 
                  description={description} 
                  onClose={() => setShowLecture(false)} 
              />
          )}
          {showCinematic && (
              <NarrativeTerminal 
                  title={`Archive Protocol: ${restOfTitle}`}
                  summary={`Accessing historical acoustic data for ${restOfTitle}. Initiating high-fidelity reconstruction sequence.`}
                  sections={[
                      { 
                          title: "Acoustic Lore", 
                          content: description, 
                          type: 'intel' 
                      },
                      { 
                          title: "Harvey's Technical Note", 
                          content: "This module has been archived into your cognitive grid. Mastery is achieved through direct simulation interaction below.", 
                          type: 'logic' 
                      }
                  ]}
                  onClose={() => setShowCinematic(false)}
              />
          )}
      </AnimatePresence>
      
      {children && (
          <div className="p-6 sm:p-8 pt-2">
              <div className="bg-[#121214] rounded-2xl border border-white/5 p-6 sm:p-8 relative overflow-hidden group/simulation">
                  <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.01)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.01)_1px,transparent_1px)] bg-[size:30px_30px] pointer-events-none" />
                  <div className="relative z-10">
                    {children}
                  </div>
              </div>
          </div>
      )}
    </div>
  );
};

export default DemoSection;
