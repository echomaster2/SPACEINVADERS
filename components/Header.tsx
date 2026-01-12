import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { OperatorProfile, DemoId, ActiveView } from '../types';
import { useUser, defaultProfile } from '../contexts/UserContext';
import SearchBar from './SearchBar';
import { useSound } from '../contexts/SoundContext';
import { useAudioPlayer } from '../contexts/AudioPlayerContext';
import UserAvatar from './UserAvatar';
import { 
    GridIcon, 
    BrainIcon, 
    TargetIcon,
    ChevronRightIcon,
    CardStackIcon,
    SpeakerWaveIcon,
    PlayIcon,
    PauseIcon,
    SparklesIcon,
    Bars3Icon,
    XMarkIcon
} from './Icons';
import SettingsModal from './SettingsModal';
import { useAIAssistant } from '../contexts/AIAssistantContext';

interface HeaderProps {
    userProfile: OperatorProfile | null;
    activeView: ActiveView;
    onResetProgress: () => void;
    onDashboardClick: () => void;
    onDossierClick: () => void;
    onArchiveClick: () => void;
    onCommsClick: () => void;
    onRoadmapClick: () => void;
    onModuleClick: (moduleId: DemoId) => void;
}

const WaveLogo = () => (
    <svg width="26" height="26" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg" className="text-[var(--gold)]">
        <path 
            d="M4 16 C8 8, 12 8, 16 16 S 24 24, 28 16" 
            stroke="currentColor" 
            strokeWidth="3.5" 
            strokeLinecap="round" 
            strokeLinejoin="round"
        />
        <motion.path 
            d="M4 16 C8 8, 12 8, 16 16 S 24 24, 28 16" 
            stroke="white" 
            strokeWidth="1" 
            strokeLinecap="round" 
            opacity="0.4"
            animate={{ strokeDashoffset: [0, -32], strokeDasharray: [4, 28] }}
            transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
        />
    </svg>
);

const CompactAudioVisualizer: React.FC<{ isPlaying: boolean; color: string }> = ({ isPlaying, color }) => (
    <div className="flex items-center gap-[1.5px] h-3">
        {[1, 2, 3, 4, 5].map(i => (
            <motion.div
                key={i}
                className={`w-[1.5px] rounded-full shadow-[0_0_5px_currentColor] ${color}`}
                animate={isPlaying ? { height: [2, 12, 4, 10, 2] } : { height: 2 }}
                transition={{ duration: 0.6, repeat: Infinity, delay: i * 0.1 }}
            />
        ))}
    </div>
);

const NeuralLinkPopover: React.FC = () => {
    const { isPlaying, togglePlay, nextTrack, mode, setMode, volume, setVolume, currentTrack, archivedLessons } = useAudioPlayer();
    const { playClick } = useSound();

    const trackTitle = typeof currentTrack === 'string' ? currentTrack : currentTrack.title;
    const themeColor = mode === 'Focus' ? 'text-cyan-400' : 'text-[var(--gold)]';
    const themeBg = mode === 'Focus' ? 'bg-cyan-400/10' : 'bg-[var(--gold)]/10';

    return (
        <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            className="absolute top-full right-0 mt-3 w-72 bg-[#0a0a0a]/95 backdrop-blur-3xl border border-white/10 rounded-2xl shadow-[0_30px_60px_rgba(0,0,0,0.8)] overflow-hidden z-[200] p-5 ring-1 ring-white/10"
        >
            <div className="flex justify-between items-center mb-6">
                <span className="text-[9px] font-black text-white/30 uppercase tracking-[0.4em]">Neural Controller</span>
                <div className="flex gap-1 bg-white/5 p-1 rounded-lg">
                    {(['Focus', 'Archive'] as const).map(m => (
                        <button
                            key={m}
                            onClick={() => { playClick(); setMode(m); }}
                            className={`px-3 py-1 rounded-md text-[8px] font-black uppercase tracking-widest transition-all ${mode === m ? 'bg-white text-black' : 'text-white/30 hover:text-white'}`}
                        >
                            {m}
                        </button>
                    ))}
                </div>
            </div>

            <div className={`p-4 rounded-xl border border-white/5 mb-6 relative overflow-hidden ${themeBg}`}>
                <div className="flex justify-between items-center relative z-10">
                    <div className="min-w-0 flex-1">
                        <p className={`text-[7px] font-mono uppercase tracking-widest mb-1 ${themeColor}`}>{mode}_Link_Active</p>
                        <h4 className="text-xs font-bold text-white truncate pr-2 uppercase">{trackTitle}</h4>
                    </div>
                    <CompactAudioVisualizer isPlaying={isPlaying} color={themeColor} />
                </div>
            </div>

            <div className="flex items-center justify-between gap-4 mb-6">
                 <div className="flex items-center gap-2">
                    <button 
                        onClick={() => { playClick(); togglePlay(); }}
                        className="w-10 h-10 rounded-full bg-white text-black flex items-center justify-center hover:scale-105 active:scale-95 transition-all shadow-xl"
                    >
                        {isPlaying ? <PauseIcon className="w-4 h-4" /> : <PlayIcon className="w-4 h-4 ml-0.5" />}
                    </button>
                    <button 
                        onClick={() => { playClick(); nextTrack(); }}
                        className="w-8 h-8 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-white/40 hover:text-white transition-all"
                    >
                        <ChevronRightIcon className="w-4 h-4" />
                    </button>
                 </div>
                 <div className="flex-1 flex items-center gap-3 bg-black/40 px-3 py-2 rounded-xl border border-white/5 shadow-inner">
                    <SpeakerWaveIcon className="w-3.5 h-3.5 text-white/20" />
                    <input 
                        type="range" min="0" max="1" step="0.01" 
                        value={volume} 
                        onChange={e => setVolume(parseFloat(e.target.value))}
                        className="w-full h-1 bg-gray-800 rounded-full appearance-none cursor-pointer accent-cyan-400"
                    />
                 </div>
            </div>

            {mode === 'Archive' && archivedLessons.length === 0 && (
                <div className="p-3 bg-red-500/5 border border-red-500/10 rounded-lg text-center">
                    <p className="text-[8px] font-bold text-red-400/60 uppercase tracking-widest leading-relaxed">
                        No neural archives captured.<br/>Use Harvey Briefs in modules.
                    </p>
                </div>
            )}
        </motion.div>
    );
};

const Header: React.FC<HeaderProps> = ({ userProfile, activeView, onResetProgress, onDashboardClick, onDossierClick, onArchiveClick, onCommsClick, onRoadmapClick, onModuleClick }) => {
  const { playClick, playHover } = useSound();
  const { isPlaying, currentTrack, togglePlay, mode } = useAudioPlayer();
  const { isOpen: isAIOpen, setIsOpen: setIsAIOpen } = useAIAssistant();
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isAudioOpen, setIsAudioOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  
  const dropdownRef = useRef<HTMLDivElement>(null);
  const audioRef = useRef<HTMLDivElement>(null);

  const level = userProfile?.level || 1;
  const xp = userProfile?.xp || 0;
  const xpProgress = (xp % 1000) / 1000 * 100;

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Morning' : hour < 18 ? 'Afternoon' : 'Evening';

  const trackTitle = typeof currentTrack === 'string' ? currentTrack : currentTrack.title;
  const audioColor = mode === 'Focus' ? 'text-cyan-400' : 'text-[var(--gold)]';

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
        if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
            setIsDropdownOpen(false);
        }
        if (audioRef.current && !audioRef.current.contains(event.target as Node)) {
            setIsAudioOpen(false);
        }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const NavItem: React.FC<{ label: string, view: ActiveView, onClick: () => void, icon: React.ReactNode }> = ({ label, view, onClick, icon }) => {
    const active = activeView === view;
    return (
        <motion.button 
            onMouseEnter={playHover}
            whileTap={{ scale: 0.96 }}
            onClick={() => { playClick(); onClick(); }}
            className={`relative flex items-center gap-2 px-2 sm:px-3 py-1.5 rounded-lg transition-all duration-300 group whitespace-nowrap`}
        >
            {active && (
                <motion.div 
                    layoutId="header-nav-bg"
                    className="absolute inset-0 bg-white/[0.08] border border-white/10 rounded-lg"
                    transition={{ type: "spring", bounce: 0.2, duration: 0.4 }}
                />
            )}
            <span className={`relative z-10 transition-colors duration-300 ${active ? 'text-[var(--gold)]' : 'text-white/30 group-hover:text-white/60'}`}>{icon}</span>
            <span className={`relative z-10 hidden sm:block text-[8px] font-black uppercase tracking-[0.2em] transition-colors duration-300 ${active ? 'text-white' : 'text-white/30 group-hover:text-white/60'}`}>
                {label}
            </span>
        </motion.button>
    );
  };

  const MobileNavItem: React.FC<{ label: string, view: ActiveView, onClick: () => void, icon: React.ReactNode }> = ({ label, view, onClick, icon }) => {
    const active = activeView === view;
    return (
        <motion.button 
            whileTap={{ scale: 0.95 }}
            onClick={() => { playClick(); setIsMobileMenuOpen(false); onClick(); }}
            className={`w-full flex items-center gap-4 px-6 py-4 rounded-2xl transition-all duration-300 border ${active ? 'bg-[var(--gold)]/10 border-[var(--gold)]/20' : 'bg-white/5 border-white/5'}`}
        >
            <span className={`${active ? 'text-[var(--gold)]' : 'text-white/40'}`}>{icon}</span>
            <span className={`text-xs font-black uppercase tracking-[0.2em] ${active ? 'text-white' : 'text-white/40'}`}>
                {label}
            </span>
        </motion.button>
    );
  };

  return (
    <>
    <AnimatePresence>
        {isMobileMenuOpen && (
            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="fixed inset-0 z-[200] bg-[#050505]/95 backdrop-blur-3xl pt-24 px-6 flex flex-col gap-4"
            >
                <button 
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="absolute top-6 right-6 p-2 rounded-full bg-white/5 border border-white/10 text-white/40 hover:text-white"
                >
                    <XMarkIcon className="w-6 h-6" />
                </button>

                <MobileNavItem label="Command Center" view="dashboard" onClick={onDashboardClick} icon={<GridIcon className="w-5 h-5" />} />
                {userProfile?.studyPath && (
                    <MobileNavItem label="Neural Roadmap" view="roadmap" onClick={onRoadmapClick} icon={<TargetIcon className="w-5 h-5" />} />
                )}
                <MobileNavItem label="Data Archives" view="archive" onClick={onArchiveClick} icon={<CardStackIcon className="w-5 h-5" />} />
                <MobileNavItem label="Comms Uplink" view="comms" onClick={onCommsClick} icon={<SpeakerWaveIcon className="w-5 h-5" />} />
                
                <div className="mt-auto mb-10 p-6 rounded-2xl bg-white/5 border border-white/10">
                     <div className="flex items-center gap-4 mb-4">
                        <UserAvatar user={userProfile || defaultProfile} size="md" />
                        <div>
                            <p className="text-white font-bold">{userProfile?.name || 'Operator'}</p>
                            <p className="text-[10px] text-white/40 font-mono uppercase tracking-widest">Lvl {level} • {xpProgress.toFixed(0)}%</p>
                        </div>
                     </div>
                     <button 
                        onClick={() => { setShowSettings(true); setIsMobileMenuOpen(false); }}
                        className="w-full py-3 rounded-xl bg-white/10 text-xs font-bold uppercase tracking-widest text-white/60 hover:text-white hover:bg-white/20 transition-all"
                     >
                        System Settings
                     </button>
                </div>
            </motion.div>
        )}
    </AnimatePresence>

    <header className="sticky top-0 z-[100] w-full px-4 py-3 pointer-events-none">
      <div className="max-w-[1700px] mx-auto relative h-16 flex items-center justify-between gap-4 px-4 sm:px-12 pointer-events-auto">
        <div className="absolute inset-0 bg-[#050505]/75 backdrop-blur-3xl border border-white/[0.08] rounded-2xl shadow-2xl overflow-hidden" />
        
        {/* Left Sector: Brand & Nav */}
        <div className="flex items-center gap-2 lg:gap-10 min-w-0 relative z-10">
            <button 
                onClick={() => setIsMobileMenuOpen(true)}
                className="lg:hidden p-2 -ml-2 text-white/60 hover:text-white"
            >
                <Bars3Icon className="w-6 h-6" />
            </button>

            <motion.div 
                whileHover={{ scale: 1.01 }} 
                className="cursor-pointer flex items-center gap-3 shrink-0" 
                onClick={onDashboardClick}
            >
                <div className="w-9 h-9 bg-black rounded-xl border border-white/10 flex items-center justify-center relative overflow-hidden group shadow-inner">
                    <div className="absolute inset-0 bg-gradient-to-tr from-[var(--gold)]/10 via-transparent to-transparent opacity-50" />
                    <WaveLogo />
                </div>
                <div className="hidden sm:flex flex-col">
                    <h1 className="text-base font-black tracking-tight text-white uppercase leading-none mb-0.5">
                        Echo<span className="text-[var(--gold)]">Master</span>
                    </h1>
                    <span className="text-[7px] font-mono font-bold text-white/20 uppercase tracking-[0.4em] leading-none">Elite_Operator</span>
                </div>
            </motion.div>

            <div className="hidden lg:flex items-center gap-0.5 bg-black/40 p-1 rounded-xl border border-white/5">
                <NavItem label="Command" view="dashboard" onClick={onDashboardClick} icon={<GridIcon className="w-3.5 h-3.5" />} />
                {userProfile?.studyPath && (
                    <NavItem label="Roadmap" view="roadmap" onClick={onRoadmapClick} icon={<TargetIcon className="w-3.5 h-3.5 text-cyan-400" />} />
                )}
                <NavItem label="Archive" view="archive" onClick={onArchiveClick} icon={<CardStackIcon className="w-3.5 h-3.5" />} />
                <NavItem label="Comms" view="comms" onClick={onCommsClick} icon={<SpeakerWaveIcon className="w-3.5 h-3.5" />} />
            </div>
        </div>
        
        {/* Center Sector: Search */}
        <div className="hidden lg:flex flex-1 flex-col items-center justify-center relative z-10 min-w-0 max-w-sm lg:max-w-md pt-2">
            <SearchBar onResultClick={onModuleClick} className="w-full" />
            <div className="flex flex-col items-center -space-y-0.5">
                <motion.div 
                    initial={{ opacity: 0, y: -5 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-[9px] font-mono font-black text-[var(--gold)] uppercase tracking-[0.4em] mt-1 whitespace-nowrap opacity-60 crt-phosphor"
                >
                    Auth: Lvl_{level}
                </motion.div>
                <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="text-[7px] font-mono font-black text-white/10 uppercase tracking-[0.2em] whitespace-nowrap"
                >
                    System_{greeting}
                </motion.div>
            </div>
        </div>
        
        {/* Right Sector: Tools & Profile */}
        <div className="flex items-center justify-end gap-3 sm:gap-4 lg:gap-6 shrink-0 relative z-10">
             {/* Enhanced Neural Uplink Control */}
             <div className="relative" ref={audioRef}>
                <motion.button 
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => { playClick(); setIsAudioOpen(!isAudioOpen); }}
                    className={`flex items-center gap-3 px-3 py-1.5 rounded-xl border transition-all duration-300 shadow-lg ${isAudioOpen ? 'bg-white/10 border-white/20' : 'bg-black/40 border-white/5'}`}
                >
                    <div className={`w-7 h-7 rounded-full flex items-center justify-center transition-all ${isPlaying ? 'bg-white text-black' : 'bg-white/10 text-white/40'}`}>
                        {isPlaying ? <PauseIcon className="w-3 h-3" /> : <PlayIcon className="w-3 h-3 ml-0.5" />}
                    </div>
                    <div className="hidden xl:flex flex-col min-w-0 text-left w-24">
                        <div className="flex items-center justify-between mb-0.5">
                             <span className={`text-[7px] font-black uppercase tracking-widest ${audioColor}`}>{mode}_Link</span>
                             <CompactAudioVisualizer isPlaying={isPlaying} color={audioColor} />
                        </div>
                        <span className="text-[8px] font-mono text-white/30 uppercase truncate">
                            {isPlaying ? trackTitle : 'Standby'}
                        </span>
                    </div>
                    <div className="xl:hidden">
                         <SparklesIcon className={`w-4 h-4 ${audioColor} ${isPlaying ? 'animate-pulse' : 'opacity-20'}`} />
                    </div>
                </motion.button>

                <AnimatePresence>
                    {isAudioOpen && <NeuralLinkPopover />}
                </AnimatePresence>
            </div>

             <button 
                onClick={() => { playClick(); setShowSettings(true); }}
                className="w-9 h-9 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center hover:bg-white/10 text-white/40 group shadow-md"
             >
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4.5 h-4.5 group-hover:rotate-45 transition-transform duration-500">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M10.34 15.84c-.688-.06-1.386-.09-2.09-.09H5.25A2.25 2.25 0 013 13.5V4.5A2.25 2.25 0 015.25 2.25h13.5A2.25 2.25 0 0121 4.5v9a2.25 2.25 0 01-2.25 2.25h-3c-.704 0-1.402.03-2.09.09m-3.32 0c-1.18.103-2.39.213-3.62.33a1.152 1.152 0 00-1.094 1.148 2.257 2.257 0 002.255 2.255 2.255 2.255 0 002.255-2.255v-.148c0-.126.003-.251.01-.376zm3.32 0c1.18.103 2.39.213 3.62.33a1.152 1.152 0 011.094 1.148 2.257 2.257 0 01-2.255 2.255 2.255 2.255 0 01-2.255-2.255v-.148c0-.126-.003-.251-.01-.376z" />
                </svg>
             </button>

             <div className="relative" ref={dropdownRef}>
                <motion.button 
                    whileTap={{ scale: 0.96 }}
                    onClick={() => { playClick(); setIsDropdownOpen(!isDropdownOpen); }}
                    className={`flex items-center gap-2 p-1 rounded-xl border transition-all duration-300 ${isDropdownOpen ? 'bg-white/10 border-[var(--gold)]/40 shadow-lg' : 'bg-white/[0.04] border-white/5 hover:border-white/20'}`}
                >
                    <UserAvatar config={userProfile?.avatarConfig || defaultProfile.avatarConfig} size={32} className="rounded-lg shadow-inner" />
                    <div className="hidden xl:flex flex-col items-start pr-2">
                        <span className="text-[7px] font-mono text-[var(--gold)] font-bold">LVL_{level}</span>
                        <span className="text-[9px] font-black text-white/90 uppercase tracking-widest leading-none">{userProfile?.name?.split(' ')[0] || 'Op'}</span>
                    </div>
                </motion.button>

                <AnimatePresence>
                {isDropdownOpen && (
                    <motion.div 
                        initial={{ opacity: 0, y: 10, scale: 0.98 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 10, scale: 0.98 }}
                        className="absolute top-full right-0 mt-3 w-64 bg-[#0a0a0a]/95 backdrop-blur-3xl border border-white/10 rounded-2xl shadow-2xl overflow-hidden z-50 ring-1 ring-white/10"
                    >
                        <div className="p-6 border-b border-white/5 bg-white/[0.02]">
                             <div className="flex items-center gap-4 mb-5">
                                <UserAvatar config={userProfile?.avatarConfig || defaultProfile.avatarConfig} size={44} className="rounded-xl shadow-lg border-white/5" />
                                <div className="min-w-0">
                                    <h3 className="font-black text-sm text-white truncate uppercase">{userProfile?.name || 'Operator'}</h3>
                                    <p className="text-[8px] text-[var(--gold)] font-mono uppercase tracking-[0.2em]">Lvl {level} Operator</p>
                                </div>
                             </div>
                             <div className="w-full bg-white/5 rounded-full h-1 overflow-hidden border border-white/5">
                                <motion.div className="bg-cyan-500 h-full" initial={{ width: 0 }} animate={{ width: `${xpProgress}%` }} />
                             </div>
                        </div>
                        <div className="p-2 grid grid-cols-2 gap-1">
                             <button onClick={() => { playClick(); onArchiveClick(); setIsDropdownOpen(false); }} className="p-3 rounded-lg hover:bg-white/5 transition-all text-center">
                                <CardStackIcon className="w-4 h-4 mx-auto mb-1 text-white/20" />
                                <span className="text-[8px] font-black text-white/40 uppercase tracking-widest">Archives</span>
                             </button>
                             <button onClick={() => { playClick(); onDossierClick(); setIsDropdownOpen(false); }} className="p-3 rounded-lg hover:bg-white/5 transition-all text-center">
                                <TargetIcon className="w-4 h-4 mx-auto mb-1 text-white/20" />
                                <span className="text-[8px] font-black text-white/40 uppercase tracking-widest">Dossier</span>
                             </button>
                        </div>
                        <div className="p-4 pt-1">
                            <button onClick={() => { playClick(); onResetProgress(); }} className="w-full py-2.5 text-[8px] font-black uppercase tracking-[0.3em] text-red-500/40 hover:text-red-500 transition-all border border-red-500/10 rounded-lg hover:bg-red-500/5">
                                Purge Identity
                            </button>
                        </div>
                    </motion.div>
                )}
                </AnimatePresence>
             </div>
        </div>
      </div>

      <AnimatePresence>
          {showSettings && <SettingsModal isOpen={showSettings} onClose={() => setShowSettings(false)} />}
      </AnimatePresence>
    </header>
    </>
  );
};

export default Header;