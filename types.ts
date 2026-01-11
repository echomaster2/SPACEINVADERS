export type DemoId = 'waves' | 'transducers' | 'doppler' | 'pulsed' | 'artifacts' | 'safety' | 'hemodynamics' | 'qa' | 'resolution' | 'harmonics' | 'tgc' | 'dynamic_range' | 'processing' | 'study_guide' | 'contrast_agents' | 'elastography' | '3d_4d' | 'advanced_artifacts' | 'knobology' | 'biomedical_physics' | 'abdominal' | 'vascular' | 'msk' | 'cardiac' | 'jeopardy' | 'spi_mock_exam' | 'clinical_case_simulator' | 'ai_history' | 'podcast_studio';

export type ActiveView = 'dashboard' | 'module' | 'dossier' | 'archive' | 'admin' | 'comms' | 'roadmap';

export type Theme = 'Classic' | 'Neon';

export type Difficulty = 'Beginner' | 'Intermediate' | 'Advanced';
export type ModuleCategory = 'Theory' | 'Simulation' | 'Practice' | 'Utility';

export interface MediaAsset {
    id: string;
    name: string;
    type: 'audio' | 'image';
    blobKey: string; // Key in IndexedDB
    tags: string[];
    timestamp: number;
}

export interface SystemMediaConfig {
    screenTracks: Record<ActiveView | 'startup' | 'global', string | null>; // Maps view to MediaAsset.id
}

export interface CourseModuleData {
  id: DemoId;
  status: string;
  icon: string;
  title: string;
  description: string;
  features: string[];
  hasWaveAnimation?: boolean;
  xpReward: number;
  difficulty: Difficulty;
  category: ModuleCategory;
}

export interface SRSCard {
  id: string;
  term: string;
  definition: string;
  frontImage?: string;
  backImage?: string;
  level: number; // 0-6 mastery
  reps: number; // SM-2 repetitions
  easeFactor: number; // SM-2 ease factor (defaults to 2.5)
  interval: number; // Days until next review
  lastReviewed: number | null;
  nextReview: number;
}

export type Priority = 'High' | 'Medium' | 'Low';

export interface StudyTask {
  id: string;
  text: string;
  isCompleted: boolean;
  priority: Priority;
}

export interface DailyMission {
  id: string;
  title: string;
  description: string;
  goal: number;
  current: number;
  xpReward: number;
  tokenReward: number;
  isCompleted: boolean;
  type: 'quiz' | 'simulate' | 'note' | 'flashcard';
}

export interface VaultItem {
    id: string;
    title: string;
    content: string;
    type: 'mnemonic' | 'script' | 'insight' | 'uplink';
    timestamp: number;
}

export interface ActivityLogItem {
  id: string;
  type: 'module_complete' | 'achievement' | 'quiz_score' | 'note_saved' | 'system_boot' | 'manual_override';
  label: string;
  timestamp: number;
  metadata?: any;
}

export interface OperatorProfile {
  name: string;
  dob?: string;
  sunSign?: string;
  joinDate: number;
  lastActiveDate: number;
  lastActiveModule: DemoId | null;
  completedModules: DemoId[];
  recentActivity: ActivityLogItem[];
  quizScores: {
    spi?: number;
    spiMockExam?: number;
  };
  achievements: string[];
  flashcardDecks: {
    [deckId: string]: SRSCard[];
  };
  studyTasks: StudyTask[];
  notes: { [sectionId: string]: string };
  learningStyle: LearningStyle | null;
  studyPath: AIStudyPath | null;
  hasCompletedOnboarding: boolean;
  theme: Theme;
  dailyInsight: {
    text: string;
    timestamp: number;
  } | null;
  vault: VaultItem[];
  xp: number;
  level: number;
  tokens: number;
  streak: number;
  dailyMissions: DailyMission[];
  avatarConfig: {
    color: string;
    accessory: string;
  };
  isPro: boolean;
  isAdmin: boolean;
}

// Legacy export for compatibility
export type UserProfile = OperatorProfile;

export interface AIQuizQuestion {
  question: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
}

export interface AIFlashcard {
  term: string;
  definition: string;
  frontImage?: string;
  backImage?: string;
}

export interface StudyPlanWeek {
  week: string;
  title: string;
  keyConcepts: string[];
  recommendedModuleIds: DemoId[];
  milestone: string;
  visualSuggestion: string;
  auditorySuggestion: string;
  readingWritingSuggestion: string;
  kinestheticSuggestion: string;
}

export type LearningStyle = 'Visual' | 'Auditory' | 'Reading/Writing' | 'Kinesthetic' | 'Multimodal';

export interface AIStudyPath {
  summary: string;
  learningStyle: LearningStyle;
  weeklyPlan: StudyPlanWeek[];
}

export interface AIStudyPlanWeakArea {
  concept: string;
  explanation: string;
  recommendedModules?: string[];
  keyTakeaway: string;
}

export interface AIStudyPlan {
  summary: string;
  weakAreas: AIStudyPlanWeakArea[];
}

export interface ClinicalCase {
  id: string;
  title: string;
  history: string;
  scanAreas: {
    id: string;
    name: string;
    imagePrompt: string;
    correctFindings: string[];
  }[];
  allFindings: string[];
  correctDiagnosis: string;
  feedbackPrompt: string;
}

export type AIHistoryItemType = 
  | 'studyPath' 
  | 'flashcards' 
  | 'chat' 
  | 'essayQuestion' 
  | 'definition' 
  | 'simplification' 
  | 'examReview' 
  | 'clinicalImage' 
  | 'clinicalFeedback';

export interface AIHistoryItem {
  id: string;
  timestamp: number;
  type: AIHistoryItemType;
  content: any;
  context?: string;
}