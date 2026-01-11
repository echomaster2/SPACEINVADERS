import React, { createContext, useState, useContext, useEffect, useCallback, ReactNode, useRef } from 'react';
import { OperatorProfile, DemoId, AIFlashcard, SRSCard, Priority, StudyTask, AIStudyPath, Theme, DailyMission, VaultItem, ActivityLogItem } from '../types';
import { ACHIEVEMENTS } from '../achievements';
import { COURSE_MODULES } from '../constants';
import { useNotification } from './NotificationContext';
import { supabase } from '../lib/supabaseClient';
import { useAudioPlayer } from './AudioPlayerContext';

const OPERATOR_PROFILE_STORAGE_KEY = 'echoMastersOperatorProfile';

const INITIAL_MISSIONS: DailyMission[] = [
  { id: 'm1', title: 'Deep Diver', description: 'Complete 1 Quiz', goal: 1, current: 0, xpReward: 250, tokenReward: 10, isCompleted: false, type: 'quiz' },
  { id: 'm2', title: 'Lab Assistant', description: 'Run 2 Simulations', goal: 2, current: 0, xpReward: 150, tokenReward: 5, isCompleted: false, type: 'simulate' },
  { id: 'm3', title: 'The Scribe', description: 'Take 1 custom note', goal: 1, current: 0, xpReward: 100, tokenReward: 5, isCompleted: false, type: 'note' },
];

export const defaultProfile: OperatorProfile = {
    name: 'Guest Operator',
    dob: '',
    sunSign: '',
    joinDate: Date.now(),
    lastActiveDate: Date.now(),
    lastActiveModule: null,
    completedModules: [],
    recentActivity: [{ id: 'init', type: 'system_boot', label: 'Neural Link Established', timestamp: Date.now() }],
    quizScores: {},
    achievements: [],
    flashcardDecks: {},
    studyTasks: [],
    notes: {},
    learningStyle: null,
    studyPath: null,
    hasCompletedOnboarding: false,
    theme: 'Classic',
    dailyInsight: null,
    vault: [],
    xp: 0,
    level: 1,
    tokens: 50,
    streak: 0,
    dailyMissions: INITIAL_MISSIONS,
    avatarConfig: { color: '#d4af37', accessory: 'none' },
    isPro: true, 
    isAdmin: false
};

interface UserContextType {
    userProfile: OperatorProfile | null;
    markModuleAsCompleted: (moduleId: DemoId) => void;
    awardAchievement: (achievementId: string) => void;
    setSpiQuizScore: (score: number) => void;
    setSpiMockExamScore: (score: number) => void;
    resetProgress: () => void;
    addFlashcardDeck: (deckId: string, cards: AIFlashcard[]) => void;
    updateCardPerformance: (deckId: string, cardId: string, quality: number) => void;
    addStudyTask: (text: string, priority: Priority) => void;
    toggleStudyTask: (taskId: string) => void;
    deleteStudyTask: (taskId: string) => void;
    updateNote: (sectionId: string, content: string) => void;
    setUserName: (name: string) => void;
    setTheme: (theme: Theme) => void;
    setStudyPath: (path: AIStudyPath | null) => void;
    setLastActiveModule: (moduleId: DemoId | null) => void;
    markOnboardingAsCompleted: () => void;
    addXp: (amount: number) => void;
    addTokens: (amount: number) => void;
    updateMissionProgress: (type: DailyMission['type'], amount: number) => void;
    updateAvatar: (config: Partial<OperatorProfile['avatarConfig']>) => void;
    setPro: (status: boolean) => void;
    updateProfile: (updates: Partial<OperatorProfile>) => void;
    logActivity: (type: ActivityLogItem['type'], label: string, metadata?: any) => void;
    setDailyInsight: (text: string) => void;
    addToVault: (item: Omit<VaultItem, 'id' | 'timestamp'>) => void;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export const UserProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [userProfile, setUserProfile] = useState<OperatorProfile | null>(null);
    const { addNotification } = useNotification();
    const { refreshArchive } = useAudioPlayer();
    const syncTimeoutRef = useRef<any>(null);

    const logActivity = useCallback((type: ActivityLogItem['type'], label: string, metadata?: any) => {
        setUserProfile(prev => {
            if (!prev) return null;
            const newActivity: ActivityLogItem = {
                id: Math.random().toString(36).substr(2, 9),
                type,
                label,
                timestamp: Date.now(),
                metadata
            };
            return {
                ...prev,
                recentActivity: [newActivity, ...prev.recentActivity].slice(0, 100)
            };
        });
    }, []);

    useEffect(() => {
        const initProfile = async () => {
            try {
                const storedProfile = localStorage.getItem(OPERATOR_PROFILE_STORAGE_KEY);
                let profile = storedProfile ? JSON.parse(storedProfile) : defaultProfile;

                const { data: cloudProfile, error } = await supabase
                    .from('user_profiles')
                    .select('profile_json')
                    .eq('name', profile.name)
                    .maybeSingle();

                if (!error && cloudProfile) {
                    profile = { ...profile, ...cloudProfile.profile_json };
                }

                const lastDate = new Date(profile.lastActiveDate).toDateString();
                const today = new Date().toDateString();
                if (lastDate !== today) {
                    profile.dailyMissions = INITIAL_MISSIONS;
                    const yesterday = new Date();
                    yesterday.setDate(yesterday.getDate() - 1);
                    if (lastDate === yesterday.toDateString()) profile.streak += 1;
                    else profile.streak = 1;
                    
                    const log: ActivityLogItem = { id: `boot-${Date.now()}`, type: 'system_boot', label: 'Neural Link Refreshed', timestamp: Date.now() };
                    profile.recentActivity = [log, ...(profile.recentActivity || [])].slice(0, 100);
                }

                profile.lastActiveDate = Date.now();
                setUserProfile(profile);
            } catch (error) {
                console.warn("Local profile initialization only.");
                setUserProfile(defaultProfile);
            }
        };
        initProfile();
    }, []);

    useEffect(() => {
        if (!userProfile) return;
        localStorage.setItem(OPERATOR_PROFILE_STORAGE_KEY, JSON.stringify(userProfile));
        if (syncTimeoutRef.current) clearTimeout(syncTimeoutRef.current);
        syncTimeoutRef.current = setTimeout(async () => {
            await supabase.from('user_profiles').upsert({
                name: userProfile.name,
                profile_json: userProfile,
                updated_at: new Date().toISOString()
            });
        }, 3000);
        return () => {
            if (syncTimeoutRef.current) clearTimeout(syncTimeoutRef.current);
        };
    }, [userProfile]);

    const updateProfile = useCallback((updates: Partial<OperatorProfile>) => {
        setUserProfile(prev => prev ? { ...prev, ...updates } : null);
    }, []);

    const addXp = useCallback((amount: number) => {
      setUserProfile(prev => {
        if (!prev) return null;
        const newXp = prev.xp + amount;
        const newLevel = Math.floor(newXp / 1000) + 1;
        if (newLevel > prev.level) {
          addNotification({ 
            id: 'level-up', 
            icon: '🚀', 
            title: `Clearance Up: Level ${newLevel}`, 
            description: 'Advanced operator pathways unlocked!' 
          });
          logActivity('manual_override', `Ascended to Level ${newLevel}`);
        }
        return { ...prev, xp: newXp, level: newLevel };
      });
    }, [addNotification, logActivity]);

    const addTokens = useCallback((amount: number) => {
      setUserProfile(prev => prev ? { ...prev, tokens: prev.tokens + amount } : null);
    }, []);

    const updateMissionProgress = useCallback((type: DailyMission['type'], amount: number) => {
      setUserProfile(prev => {
        if (!prev) return null;
        let bonusXp = 0;
        let bonusTokens = 0;
        const updatedMissions = prev.dailyMissions.map(m => {
          if (m.type === type && !m.isCompleted) {
            const newCurrent = m.current + amount;
            const completed = newCurrent >= m.goal;
            if (completed) {
              bonusXp += m.xpReward;
              bonusTokens += m.tokenReward;
              addNotification({ id: m.id, icon: '🎯', title: 'Mission Executed!', description: m.title });
              logActivity('manual_override', `Mission Completed: ${m.title}`);
            }
            return { ...m, current: newCurrent, isCompleted: completed };
          }
          return m;
        });
        if (bonusXp > 0 || bonusTokens > 0) {
           return { 
             ...prev, 
             dailyMissions: updatedMissions, 
             xp: prev.xp + bonusXp, 
             tokens: prev.tokens + bonusTokens,
             level: Math.floor((prev.xp + bonusXp) / 1000) + 1 
           };
        }
        return { ...prev, dailyMissions: updatedMissions };
      });
    }, [addNotification, logActivity]);

    const markModuleAsCompleted = useCallback((moduleId: DemoId) => {
        setUserProfile(prev => {
            if (!prev || prev.completedModules.includes(moduleId)) return prev;
            return {
                ...prev,
                completedModules: [...prev.completedModules, moduleId],
                xp: prev.xp + 500,
                level: Math.floor((prev.xp + 500) / 1000) + 1
            };
        });
        logActivity('module_complete', `Archive Synchronized: ${moduleId}`);
    }, [logActivity]);

    const awardAchievement = useCallback((achievementId: string) => {
        const achievement = ACHIEVEMENTS.find(a => a.id === achievementId);
        if (!achievement) return;
        setUserProfile(prev => {
            if (!prev || prev.achievements.includes(achievementId)) return prev;
            addNotification(achievement);
            return {
                ...prev,
                achievements: [...prev.achievements, achievementId],
                xp: prev.xp + 200,
                level: Math.floor((prev.xp + 200) / 1000) + 1
            };
        });
        logActivity('achievement', `Medal Unlocked: ${achievement.title}`);
    }, [addNotification, logActivity]);
    
    const setSpiQuizScore = useCallback((score: number) => {
        setUserProfile(prev => {
            if (!prev) return prev;
            const currentBest = prev.quizScores.spi ?? -1;
            if (score > currentBest) {
                return { ...prev, quizScores: { ...prev.quizScores, spi: score } };
            }
            return prev;
        });
    }, []);

    const setSpiMockExamScore = useCallback((score: number) => {
        setUserProfile(prev => {
            if (!prev) return prev;
            const currentBest = prev.quizScores.spiMockExam ?? -1;
            if (score > currentBest) {
                return { ...prev, quizScores: { ...prev.quizScores, spiMockExam: score } };
            }
            return prev;
        });
    }, []);

    const resetProgress = useCallback(() => {
        if (window.confirm("Wipe neural cache? All XP, levels, and progress will be deleted.")) {
            setUserProfile({
                ...defaultProfile,
                name: userProfile?.name || 'Guest Operator',
                joinDate: userProfile?.joinDate || Date.now(),
            });
            logActivity('manual_override', 'Neural Cache Purged');
        }
    }, [userProfile, logActivity]);
    
    const addFlashcardDeck = useCallback((deckId: string, cards: AIFlashcard[]) => {
        const newCards: SRSCard[] = cards.map((card, index) => ({
            id: `${deckId}-${Date.now()}-${index}`,
            term: card.term,
            definition: card.definition,
            frontImage: card.frontImage,
            backImage: card.backImage,
            level: 1,
            reps: 0,
            easeFactor: 2.5,
            interval: 0,
            lastReviewed: null,
            nextReview: Date.now(),
        }));
        setUserProfile(prev => prev ? { ...prev, flashcardDecks: { ...prev.flashcardDecks, [deckId]: [...(prev.flashcardDecks[deckId] || []), ...newCards] } } : null);
    }, []);

    const updateCardPerformance = useCallback((deckId: string, cardId: string, quality: number) => {
        setUserProfile(prev => {
            if (!prev || !prev.flashcardDecks[deckId]) return prev;
            const updatedCards = prev.flashcardDecks[deckId].map(card => {
                if (card.id === cardId) {
                    let { reps, easeFactor, interval } = card;

                    // SM-2 Logic Implementation
                    if (quality >= 3) { // Correct Response
                        if (reps === 0) {
                            interval = 1;
                        } else if (reps === 1) {
                            interval = 6;
                        } else {
                            interval = Math.round(interval * easeFactor);
                        }
                        reps += 1;
                    } else { // Incorrect Response
                        reps = 0;
                        interval = 1;
                    }

                    // Adjust Ease Factor
                    easeFactor = easeFactor + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02));
                    if (easeFactor < 1.3) easeFactor = 1.3;

                    const nextReview = Date.now() + (interval * 24 * 60 * 60 * 1000);
                    const newLevel = Math.min(6, Math.floor(interval / 10)); // Visual mastery leveling

                    return { 
                        ...card, 
                        reps, 
                        easeFactor, 
                        interval, 
                        level: newLevel,
                        lastReviewed: Date.now(), 
                        nextReview 
                    };
                }
                return card;
            });
            if (quality >= 3) updateMissionProgress('flashcard', 1);
            return { ...prev, flashcardDecks: { ...prev.flashcardDecks, [deckId]: updatedCards } };
        });
    }, [updateMissionProgress]);

    const addStudyTask = useCallback((text: string, priority: Priority) => {
        setUserProfile(prev => {
            if (!prev) return prev;
            const newTask: StudyTask = { id: Math.random().toString(36).substr(2, 9), text, isCompleted: false, priority };
            return { ...prev, studyTasks: [...(prev.studyTasks || []), newTask] };
        });
    }, []);

    const toggleStudyTask = useCallback((taskId: string) => {
        setUserProfile(prev => prev ? { ...prev, studyTasks: prev.studyTasks.map(t => t.id === taskId ? { ...t, isCompleted: !t.isCompleted } : t) } : null);
    }, []);

    const deleteStudyTask = useCallback((taskId: string) => {
        setUserProfile(prev => prev ? { ...prev, studyTasks: prev.studyTasks.filter(t => t.id !== taskId) } : null);
    }, []);
    
    const updateNote = useCallback((sectionId: string, content: string) => {
        setUserProfile(prev => {
            if (!prev) return null;
            updateMissionProgress('note', 1);
            return { ...prev, notes: { ...prev.notes, [sectionId]: content } };
        });
    }, [updateMissionProgress]);

    const setUserName = useCallback((name: string) => {
        setUserProfile(prev => (prev ? { ...prev, name } : null));
    }, []);

    const setTheme = useCallback((theme: Theme) => {
        setUserProfile(prev => (prev ? { ...prev, theme } : null));
    }, []);

    const setStudyPath = useCallback((path: AIStudyPath | null) => {
        setUserProfile(prev => prev ? { ...prev, studyPath: path, learningStyle: path ? path.learningStyle : prev.learningStyle } : null);
    }, []);

    const setLastActiveModule = useCallback((moduleId: DemoId | null) => {
        setUserProfile(prev => (prev ? { ...prev, lastActiveModule: moduleId } : null));
    }, []);

    const markOnboardingAsCompleted = useCallback(() => {
        setUserProfile(prev => prev ? { ...prev, hasCompletedOnboarding: true } : null);
    }, []);

    const setDailyInsight = useCallback((text: string) => {
        setUserProfile(prev => prev ? { 
            ...prev, 
            dailyInsight: { text, timestamp: Date.now() } 
        } : null);
    }, []);

    const addToVault = useCallback((item: Omit<VaultItem, 'id' | 'timestamp'>) => {
        setUserProfile(prev => {
            if (!prev) return null;
            const newItem: VaultItem = {
                ...item,
                id: `vlt-${Date.now()}`,
                timestamp: Date.now()
            };
            addNotification({ 
                id: 'vault-add', 
                icon: '📂', 
                title: 'Data Vaulted', 
                description: `Saved to Operator Archive: ${item.title}` 
            });
            refreshArchive();
            return { ...prev, vault: [newItem, ...prev.vault] };
        });
    }, [addNotification, refreshArchive]);

    const updateAvatar = useCallback((config: Partial<OperatorProfile['avatarConfig']>) => {
        setUserProfile(prev => prev ? { 
            ...prev, 
            avatarConfig: { ...prev.avatarConfig, ...config } 
        } : null);
    }, []);

    const setPro = useCallback((status: boolean) => {
        setUserProfile(prev => prev ? { ...prev, isPro: status } : null);
    }, []);

    return (
        <UserContext.Provider value={{ 
          userProfile, markModuleAsCompleted, awardAchievement, setSpiQuizScore, setSpiMockExamScore, 
          resetProgress, addFlashcardDeck, updateCardPerformance, addStudyTask, toggleStudyTask, 
          deleteStudyTask, updateNote, setUserName, setTheme, addXp, addTokens, updateMissionProgress,
          setStudyPath, setLastActiveModule, markOnboardingAsCompleted, updateAvatar, setPro, updateProfile, logActivity,
          setDailyInsight, addToVault
        }}>
            {children}
        </UserContext.Provider>
    );
};

export const useUser = (): UserContextType => {
    const context = useContext(UserContext);
    if (context === undefined) throw new Error('useUser must be used within a UserProvider');
    return context;
};