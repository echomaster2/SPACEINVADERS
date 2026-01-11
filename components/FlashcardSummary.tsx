import React, { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { UserProfile, DemoId, SRSCard, AIFlashcard } from '../types';
import ControlButton from './demos/ControlButton';
import { PRE_GENERATED_FLASHCARDS } from '../flashcard-data';
import { BrainIcon, ChevronRightIcon, CardStackIcon, SparklesIcon, CheckCircleIcon } from './Icons';
import { useUser } from '../contexts/UserContext';
import { useSound } from '../contexts/SoundContext';

interface FlashcardSummaryProps {
    userProfile: UserProfile | null;
    onModuleClick: (moduleId: DemoId) => void;
}

const isUserCard = (card: any): card is SRSCard => {
    return (card as SRSCard).reps !== undefined;
};

const MasteryDots: React.FC<{ card: SRSCard }> = ({ card }) => (
    <div className="flex flex-col items-center gap-1">
        <div className="flex items-center gap-1 bg-black/60 px-1.5 py-1 rounded-full border border-white/10 backdrop-blur-md" title={`Mastery Level: ${card.level}/6`}>
            {[1, 2, 3, 4, 5, 6].map(i => (
                <div 
                    key={i} 
                    className={`w-1 h-1 sm:w-1.5 sm:h-1.5 rounded-full transition-all duration-300 ${
                        i <= card.level 
                            ? 'bg-[var(--gold)] shadow-[0_0_6px_var(--gold)] scale-110' 
                            : 'bg-white/10 scale-90'
                    }`} 
                />
            ))}
        </div>
        <span className="text-[6px] font-mono text-white/20 uppercase tracking-widest mt-1">Ease: {card.easeFactor.toFixed(1)}</span>
    </div>
);

const SRSButton: React.FC<{ 
    label: string, 
    sub: string, 
    color: string, 
    onClick: (e: React.MouseEvent) => void 
}> = ({ label, sub, color, onClick }) => (
    <button 
        onClick={onClick}
        className={`group relative flex flex-col items-center justify-center py-2 px-1 rounded-xl transition-all duration-300 hover:bg-white/5 active:scale-95`}
    >
        <span className={`text-[9px] font-black uppercase tracking-tighter ${color} mb-0.5 group-hover:scale-110 transition-transform`}>{label}</span>
        <span className="text-[7px] text-white/20 font-mono group-hover:text-white/40 transition-colors">{sub}</span>
    </button>
);

const FlashcardSummary: React.FC<FlashcardSummaryProps> = ({ userProfile, onModuleClick }) => {
    const DECK_ID = 'spi_study_guide';
    const { updateCardPerformance } = useUser();
    const { playClick, playSuccess, playError, playWhoosh } = useSound();
    
    const [isFlipped, setIsFlipped] = useState(false);
    const [cardIndex, setCardIndex] = useState(0);
    const [isClient, setIsClient] = useState(false);

    useEffect(() => {
        setIsClient(true);
    }, []);
    
    const { displayQueue, dueCount, hasUserDeck } = useMemo(() => {
        const userDeck = userProfile?.flashcardDecks?.[DECK_ID] || [];
        const now = Date.now();
        const dueCards = userDeck.filter(card => card.nextReview <= now);
        
        let queue: (SRSCard | AIFlashcard)[] = [];

        if (userDeck.length > 0) {
            const sortedDue = [...dueCards].sort((a, b) => a.nextReview - b.nextReview);
            queue = [...sortedDue];
            if (queue.length < 5) {
                const others = userDeck.filter(c => !dueCards.includes(c));
                const shuffled = [...others].sort(() => 0.5 - Math.random());
                queue = [...queue, ...shuffled.slice(0, 10 - queue.length)];
            }
        } else {
            const shuffled = [...PRE_GENERATED_FLASHCARDS].sort(() => 0.5 - Math.random());
            queue = shuffled.slice(0, 10);
        }

        return {
            displayQueue: queue,
            dueCount: dueCards.length,
            hasUserDeck: userDeck.length > 0
        };
    }, [userProfile]);

    const activeCard = displayQueue[cardIndex % displayQueue.length];

    const handleNext = (e?: React.MouseEvent) => {
        e?.stopPropagation();
        setIsFlipped(false);
        playWhoosh(0.5);
        setTimeout(() => setCardIndex(prev => (prev + 1) % displayQueue.length), 150);
    };

    const handleGrade = (e: React.MouseEvent, quality: number) => {
        e.stopPropagation();
        if (!isUserCard(activeCard)) return;

        if (quality >= 3) playSuccess();
        else playError();

        updateCardPerformance(DECK_ID, activeCard.id, quality);
        handleNext();
    };

    const getNextIntervalPreview = (card: SRSCard, quality: number) => {
        if (quality < 3) return "Next: 1d";
        let interval = card.interval || 0;
        if (card.reps === 0) interval = 1;
        else if (card.reps === 1) interval = 6;
        else {
            const tempEf = card.easeFactor + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02));
            interval = Math.round(card.interval * Math.max(1.3, tempEf));
        }
        return `Next: ${interval}d`;
    };

    if (!isClient || !activeCard) return null;

    return (
        <div className="bg-[#0f0f0f]/80 backdrop-blur-md border border-white/10 rounded-3xl p-5 sm:p-6 h-full flex flex-col relative overflow-hidden group shadow-2xl">
            <div className={`absolute -top-20 -right-20 w-80 h-80 rounded-full blur-[100px] transition-colors duration-1000 pointer-events-none ${dueCount > 0 ? 'bg-red-500/10' : 'bg-green-500/5'}`}></div>

            <div className="flex justify-between items-center mb-5 sm:mb-6 relative z-10 flex-shrink-0">
                <div className="flex items-center gap-2.5 sm:gap-3">
                    <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-br from-white/10 to-transparent border border-white/10 flex items-center justify-center text-[var(--gold)] shadow-inner">
                        <CardStackIcon className="w-4 sm:w-5 h-4 sm:h-5" />
                    </div>
                    <div>
                        <h2 className="text-[11px] sm:text-sm font-bold text-white uppercase tracking-wider">Neural Adaptive</h2>
                        <span className="text-[8px] sm:text-[10px] text-white/40 font-mono block mt-0.5 tracking-wider">
                            {hasUserDeck ? 'SRS ENGINE v2' : 'PREVIEW'}
                        </span>
                    </div>
                </div>
                {dueCount > 0 ? (
                    <div className="flex items-center gap-1.5 sm:gap-2 bg-red-500/10 border border-red-500/30 px-2 sm:px-3 py-1 sm:py-1.5 rounded-lg shadow-[0_0_15px_rgba(239,68,68,0.1)]">
                        <div className="w-1.5 h-1.5 bg-red-500 rounded-full animate-pulse"></div>
                        <span className="block text-[10px] sm:text-xs font-bold text-red-400 leading-none">{dueCount} DUE</span>
                    </div>
                ) : (
                    <div className="flex items-center gap-1.5 sm:gap-2 px-2 sm:px-3 py-1 sm:py-1.5 rounded-lg bg-green-500/10 border border-green-500/20">
                        <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse shadow-[0_0_5px_#22c55e]"></div>
                        <span className="text-[10px] sm:text-xs font-bold text-green-400 uppercase tracking-wide">Synced</span>
                    </div>
                )}
            </div>

            <div className="flex-grow relative z-10 perspective-[1200px] group/card-area mb-4 flex flex-col justify-center items-center">
                <div className="absolute top-2 left-6 right-6 bottom-[-6px] bg-[#1a1a1a] rounded-2xl transform scale-[0.96] translate-y-1.5 z-0 border border-white/5 shadow-lg" />
                
                <div 
                    className="w-full h-72 sm:h-80 relative cursor-pointer z-20 transition-transform duration-300 hover:scale-[1.01]"
                    onClick={() => { playClick(); setIsFlipped(!isFlipped); }}
                >
                    <motion.div
                        className="w-full h-full relative"
                        initial={false}
                        animate={{ rotateY: isFlipped ? 180 : 0 }}
                        transition={{ duration: 0.6, type: 'spring', stiffness: 260, damping: 20 }}
                        style={{ transformStyle: 'preserve-3d' }}
                    >
                        {/* FRONT FACE */}
                        <div 
                            className="absolute inset-0 rounded-2xl flex flex-col items-center justify-between text-center shadow-2xl backface-hidden bg-[#121212] border border-white/10 overflow-hidden"
                            style={{ backfaceVisibility: 'hidden' }}
                        >
                            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-[var(--gold)] to-transparent opacity-40"></div>
                            
                            <div className="w-full p-3 sm:p-4 flex justify-between items-center relative z-10">
                                {isUserCard(activeCard) ? <MasteryDots card={activeCard} /> : <div className="w-8"/>}
                                <div className="text-[8px] font-mono text-[var(--gold)] bg-[var(--gold)]/10 px-1.5 py-0.5 rounded border border-[var(--gold)]/20">
                                    {String(cardIndex + 1).padStart(2, '0')} / {String(displayQueue.length).padStart(2, '0')}
                                </div>
                            </div>

                            <div className="flex-grow flex flex-col items-center justify-center w-full px-4 sm:px-6 relative z-10">
                                {activeCard.frontImage ? (
                                    <div className="mb-3 sm:mb-4 relative group/img w-full max-w-[160px] sm:max-w-[200px]">
                                        <div className="h-20 sm:h-28 w-full flex justify-center items-center bg-black/60 rounded-lg p-2 sm:p-3 border border-white/10 relative">
                                            <img src={activeCard.frontImage} alt="Visual" className="h-full object-contain max-w-full drop-shadow-md" />
                                        </div>
                                    </div>
                                ) : (
                                    <div className="w-8 h-8 sm:w-12 sm:h-12 mb-3 sm:mb-4 text-[var(--gold)] opacity-50">
                                        <SparklesIcon />
                                    </div>
                                )}
                                <h3 className="text-sm sm:text-xl font-bold text-white leading-snug line-clamp-4 px-2">
                                    {activeCard.term}
                                </h3>
                            </div>
                            
                            <div className="w-full p-3 sm:p-4 relative z-10">
                                <span className="text-[7px] sm:text-[8px] font-mono text-white/10 uppercase tracking-[0.4em]">Click to Deconstruct</span>
                            </div>
                        </div>

                        {/* BACK FACE */}
                        <div 
                            className="absolute inset-0 rounded-2xl flex flex-col items-center shadow-2xl backface-hidden bg-[#0a0a0a] border border-[var(--gold)]/30 overflow-hidden"
                            style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}
                        >
                            <div className="w-full p-2.5 sm:p-3 border-b border-white/5 bg-white/[0.02] flex justify-center relative">
                                <p className="text-[8px] sm:text-[9px] text-[var(--gold)] uppercase tracking-[0.2em] font-bold">Acoustic Breakdown</p>
                                {isUserCard(activeCard) && (
                                    <div className="absolute right-4 top-1/2 -translate-y-1/2 scale-75">
                                         <MasteryDots card={activeCard} />
                                    </div>
                                )}
                            </div>
                            
                            <div className="flex-grow w-full overflow-y-auto p-4 sm:p-6 flex flex-col items-center custom-scrollbar">
                                <p className="text-xs sm:text-base text-white/90 leading-relaxed font-medium text-center break-words w-full">
                                    {activeCard.definition}
                                </p>
                                {activeCard.backImage && (
                                     <div className="mt-3 sm:mt-4 w-full flex justify-center bg-black/40 p-2 rounded-lg border border-white/10">
                                        <img src={activeCard.backImage} alt="Visual" className="h-20 sm:h-28 object-contain max-w-full" />
                                    </div>
                                )}
                            </div>

                            {isUserCard(activeCard) ? (
                                <div className="w-full grid grid-cols-4 border-t border-white/5 p-1 bg-black/80 backdrop-blur-xl">
                                    <SRSButton 
                                        label="Again" 
                                        sub="1d" 
                                        color="text-red-500" 
                                        onClick={(e) => handleGrade(e, 0)} 
                                    />
                                    <SRSButton 
                                        label="Hard" 
                                        sub={getNextIntervalPreview(activeCard, 3)} 
                                        color="text-orange-400" 
                                        onClick={(e) => handleGrade(e, 3)} 
                                    />
                                    <SRSButton 
                                        label="Good" 
                                        sub={getNextIntervalPreview(activeCard, 4)} 
                                        color="text-green-400" 
                                        onClick={(e) => handleGrade(e, 4)} 
                                    />
                                    <SRSButton 
                                        label="Easy" 
                                        sub={getNextIntervalPreview(activeCard, 5)} 
                                        color="text-cyan-400" 
                                        onClick={(e) => handleGrade(e, 5)} 
                                    />
                                </div>
                            ) : (
                                <div className="w-full p-4 border-t border-white/5 bg-black/40">
                                    <button 
                                        onClick={(e) => { e.stopPropagation(); handleNext(); }}
                                        className="w-full py-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-[10px] font-black text-white uppercase tracking-widest transition-all"
                                    >
                                        Next Subject
                                    </button>
                                </div>
                            )}
                        </div>
                    </motion.div>
                </div>
            </div>

            <div className="relative z-10 mt-auto">
                <ControlButton 
                    onClick={() => onModuleClick('study_guide')} 
                    fullWidth
                    secondary
                    className="h-10 sm:h-11 border-white/10 hover:border-[var(--gold)]/30"
                >
                    <div className="flex items-center justify-center gap-2 text-[10px] sm:text-xs uppercase tracking-widest font-bold">
                        <span>{hasUserDeck ? "Session Optimized" : "Deck Archive"}</span>
                        <BrainIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                    </div>
                </ControlButton>
            </div>
        </div>
    );
};

export default FlashcardSummary;