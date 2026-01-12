import React, { Suspense, lazy, useLayoutEffect, useState, useEffect, useRef, Component } from 'react';
import { DemoId } from '../types';
import { COURSE_MODULES } from '../constants';
import LoadingSpinner from './LoadingSpinner';
import ModuleCompletionSummary from './ModuleCompletionSummary';
import { motion, AnimatePresence } from 'framer-motion';
import { useUser } from '../contexts/UserContext';
import { supabase } from '../lib/supabaseClient';
import PricingModal from './PricingModal';
import ControlButton from './demos/ControlButton';
import { SparklesIcon, ChevronRightIcon } from './Icons';

// Lazily import all demo components
const WavesDemo = lazy(() => import('./demos/WavesDemo'));
const TransducersDemo = lazy(() => import('./demos/TransducersDemo'));
const DopplerDemo = lazy(() => import('./demos/DopplerDemo'));
const PulsedWaveDemo = lazy(() => import('./demos/PulsedWaveDemo'));
const ArtifactsDemo = lazy(() => import('./demos/ArtifactsDemo'));
const HemodynamicsDemo = lazy(() => import('./demos/HemodynamicsDemo'));
const QualityAssuranceDemo = lazy(() => import('./demos/QualityAssuranceDemo'));
const ResolutionDemo = lazy(() => import('./demos/ResolutionDemo'));
const HarmonicsDemo = lazy(() => import('./demos/HarmonicsDemo'));
const ContrastAgentsDemo = lazy(() => import('./demos/ContrastAgentsDemo'));
const SafetyDemo = lazy(() => import('./demos/SafetyDemo'));
const TgcDemo = lazy(() => import('./demos/TgcDemo'));
const DynamicRangeDemo = lazy(() => import('./demos/DynamicRangeDemo'));
const ProcessingDemo = lazy(() => import('./demos/ProcessingDemo'));
const StudyGuideDemo = lazy(() => import('./demos/StudyGuideDemo'));
const ElastographyDemo = lazy(() => import('./demos/ElastographyDemo'));
const ThreeDDemo = lazy(() => import('./demos/ThreeDDemo'));
const AdvancedArtifactsDemo = lazy(() => import('./demos/AdvancedArtifactsDemo'));
const KnobologyDemo = lazy(() => import('./demos/KnobologyDemo'));
const BiomedicalPhysicsDemo = lazy(() => import('./demos/BiomedicalPhysicsDemo'));
const AbdominalDemo = lazy(() => import('./demos/AbdominalDemo'));
const VascularDemo = lazy(() => import('./demos/VascularDemo'));
const MSKDemo = lazy(() => import('./demos/MSKDemo'));
const CardiacDemo = lazy(() => import('./demos/CardiacDemo'));
const ComingSoonDemo = lazy(() => import('./demos/ComingSoonDemo'));
const JeopardyDemo = lazy(() => import('./demos/JeopardyDemo'));
const SpiMockExamDemo = lazy(() => import('./demos/SpiMockExamDemo'));
const ClinicalCaseDemo = lazy(() => import('./demos/ClinicalCaseDemo'));
const AIHistoryDemo = lazy(() => import('./demos/AIHistoryDemo'));
const PodcastStudioDemo = lazy(() => import('./demos/PodcastStudioDemo'));

class DemoErrorBoundary extends Component<{ children: React.ReactNode }, { hasError: boolean }> {
  state = { hasError: false };

  static getDerivedStateFromError(error: Error) {
    return { hasError: true };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error("Demo loading error:", error, errorInfo);
  }

  componentDidUpdate(prevProps: { children: React.ReactNode }) {
    if (this.props.children !== prevProps.children) {
      this.setState({ hasError: false });
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex flex-col items-center justify-center py-20 text-center border border-red-500/20 bg-red-500/5 rounded-3xl p-10">
            <div className="w-16 h-16 rounded-full bg-red-500/10 flex items-center justify-center mb-6 border border-red-500/20">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-8 h-8 text-red-500">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
                </svg>
            </div>
            <h3 className="text-xl font-black text-red-500 mb-2 uppercase tracking-widest">Module Load Failure</h3>
            <p className="text-white/60 mb-8 max-w-md">The neural link to this training module was interrupted. This usually indicates a network fluctuation or data corruption.</p>
            <button 
                onClick={() => window.location.reload()}
                className="px-8 py-4 bg-red-500 text-black rounded-xl hover:bg-red-400 transition-colors uppercase tracking-widest text-xs font-black shadow-lg shadow-red-500/20"
            >
                Re-initialize System
            </button>
        </div>
      );
    }

    return this.props.children;
  }
}

interface ModuleViewProps {
  moduleId: DemoId;
  onClose: () => void;
  onNavigate: (newModuleId: DemoId) => void;
}

const ModuleNavigation: React.FC<{ currentModuleId: DemoId; onNavigate: (newModuleId: DemoId) => void; }> = ({ currentModuleId, onNavigate }) => {
    const currentIndex = COURSE_MODULES.findIndex(m => m.id === currentModuleId);
    
    if (currentIndex === -1) return null;

    const prevModule = currentIndex > 0 ? COURSE_MODULES[currentIndex - 1] : null;
    const nextModule = currentIndex < COURSE_MODULES.length - 1 ? COURSE_MODULES[currentIndex + 1] : null;

    return (
        <motion.div 
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8, duration: 0.6, type: "spring", stiffness: 100 }}
            className="mt-20 sm:mt-24 lg:mt-32 grid grid-cols-1 sm:grid-cols-2 gap-6 sm:gap-8 lg:gap-10 pt-16 lg:pt-20 border-t border-white/[0.08]"
        >
            {prevModule ? (
                <button 
                    onClick={() => onNavigate(prevModule.id)} 
                    className="flex items-center gap-6 lg:gap-8 p-6 sm:p-8 lg:p-12 rounded-[3rem] border border-white/5 bg-white/[0.02] hover:bg-white/[0.04] hover:border-[var(--gold)]/30 transition-all group w-full text-left relative overflow-hidden shadow-2xl"
                >
                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_left,rgba(212,175,55,0.05)_0%,transparent_60%)]" />
                    <div className="w-16 h-16 lg:w-20 lg:h-20 rounded-[1.5rem] bg-black border border-white/10 flex items-center justify-center group-hover:bg-[var(--gold)] group-hover:text-black transition-all shrink-0 border border-white/5 group-hover:border-transparent relative z-10 shadow-2xl">
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={4} stroke="currentColor" className="w-6 h-6 lg:w-9 lg:h-9 rotate-180">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
                        </svg>
                    </div>
                    <div className="min-w-0 relative z-10">
                        <span className="block text-[10px] lg:text-xs text-white/20 uppercase tracking-[0.4em] mb-3 font-black">Archive_Node_Prev</span>
                        <span className="block text-lg lg:text-2xl font-black text-white truncate tracking-tighter uppercase crt-phosphor">{prevModule.title}</span>
                    </div>
                </button>
            ) : <div className="hidden sm:block" />}
            
            {nextModule ? (
                 <button 
                    onClick={() => onNavigate(nextModule.id)} 
                    className="flex items-center justify-end gap-6 lg:gap-8 p-6 sm:p-8 lg:p-12 rounded-[3rem] border border-white/5 bg-white/[0.02] hover:bg-white/[0.04] hover:border-[var(--gold)]/30 transition-all group w-full text-right relative overflow-hidden shadow-2xl"
                >
                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_right,rgba(6,182,212,0.05)_0%,transparent_60%)]" />
                    <div className="min-w-0 relative z-10 order-1 sm:order-none">
                        <span className="block text-[10px] lg:text-xs text-white/20 uppercase tracking-[0.4em] mb-3 font-black">Archive_Node_Next</span>
                        <span className="block text-lg lg:text-2xl font-black text-white truncate tracking-tighter uppercase crt-phosphor">{nextModule.title}</span>
                    </div>
                    <div className="w-16 h-16 lg:w-20 lg:h-20 rounded-[1.5rem] bg-black border border-white/10 flex items-center justify-center group-hover:bg-cyan-500 group-hover:text-black transition-all shrink-0 border border-white/5 group-hover:border-transparent relative z-10 shadow-2xl order-none sm:order-1">
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={4} stroke="currentColor" className="w-6 h-6 lg:w-9 lg:h-9">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
                        </svg>
                    </div>
                </button>
            ) : <div className="hidden sm:block" />}
        </motion.div>
    );
};

const getCategory = (status: string) => {
    if (['Clinical', 'New!'].includes(status)) return 'Clinical_Kernels';
    if (['Game', 'Challenge', 'Resource', 'Professional'].includes(status)) return 'Field_Diagnostics';
    return 'Core_Physics';
};

const ModuleView: React.FC<ModuleViewProps> = ({ moduleId, onClose, onNavigate }) => {
  const [showSummary, setShowSummary] = useState(false);
  const [showPricing, setShowPricing] = useState(false);
  const [dbStatus, setDbStatus] = useState<'syncing' | 'online' | 'error'>('syncing');
  const { userProfile } = useUser();
  const prevCompletedRef = useRef<DemoId[]>(userProfile?.completedModules || []);

  useEffect(() => {
      const checkSupabase = async () => {
          try {
              const { error } = await supabase.from('user_profiles').select('count', { count: 'exact', head: true });
              if (error) setDbStatus('error');
              else setDbStatus('online');
          } catch (e) {
              setDbStatus('error');
          }
      };
      checkSupabase();
  }, []);

  useEffect(() => {
      setShowSummary(false);
      if (userProfile) prevCompletedRef.current = userProfile.completedModules;
  }, [moduleId, userProfile]);

  useEffect(() => {
      if (!userProfile) return;
      const currentCompleted = userProfile.completedModules;
      if (currentCompleted.length > prevCompletedRef.current.length) {
        if (currentCompleted.includes(moduleId) && !prevCompletedRef.current.includes(moduleId)) {
            setShowSummary(true);
        }
      }
      prevCompletedRef.current = currentCompleted;
  }, [userProfile?.completedModules, moduleId]);

  useLayoutEffect(() => {
    window.scrollTo(0, 0);
  }, [moduleId]);

  const moduleInfo = COURSE_MODULES.find(m => m.id === moduleId);
  
  if (!moduleInfo) {
      return (
        <div className="min-h-screen flex flex-col bg-[#010103] items-center justify-center p-8 text-center">
            <div className="w-20 h-20 bg-red-500/10 rounded-full flex items-center justify-center mb-6 border border-red-500/20">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-10 h-10 text-red-500">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
                </svg>
            </div>
            <h1 className="text-3xl font-black text-white mb-2 uppercase tracking-tight">Module Not Found</h1>
            <p className="text-white/40 mb-8 max-w-md">The requested training module "{moduleId}" could not be located in the neural database.</p>
            <button onClick={onClose} className="px-8 py-3 bg-white/10 hover:bg-white/20 text-white rounded-xl transition-colors uppercase tracking-widest text-xs font-bold border border-white/10">
                Return to Dashboard
            </button>
        </div>
      );
  }

  const category = getCategory(moduleInfo.status);
  const isPremiumRestricted = (moduleInfo.status === 'Premium' || moduleInfo.status === 'New!') && !userProfile?.isPro;

  const renderDemoComponent = () => {
    if (isPremiumRestricted) {
        return (
            <div className="flex flex-col items-center justify-center h-[600px] text-center p-16 bg-black/60 rounded-[4rem] border border-[var(--gold)]/30 shadow-[0_0_100px_rgba(0,0,0,1)] relative overflow-hidden">
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(212,175,55,0.08)_0%,transparent_80%)]" />
                <SparklesIcon className="w-24 h-24 text-[var(--gold)] mb-10 animate-pulse shadow-[0_0_30px_var(--gold-glow)]" />
                <h3 className="text-5xl font-black text-white uppercase tracking-tighter mb-6 leading-none crt-phosphor">Access_Link_Denied</h3>
                <p className="text-white/40 max-w-lg mb-14 text-lg leading-relaxed font-medium">
                    This advanced operational node requires <span className="text-[var(--gold)] font-black">PRO Clearance</span> for full data-feed synchronization.
                </p>
                <ControlButton 
                    onClick={() => setShowPricing(true)}
                    className="h-16 px-16 bg-white text-black font-black uppercase tracking-[0.3em] shadow-[0_0_60px_rgba(255,255,255,0.2)] hover:scale-105 active:scale-95 transition-all"
                >
                    Initialize Upgrade
                </ControlButton>
            </div>
        );
    }

    switch (moduleId) {
        case 'waves': return <WavesDemo />;
        case 'transducers': return <TransducersDemo />;
        case 'doppler': return <DopplerDemo />;
        case 'pulsed': return <PulsedWaveDemo />;
        case 'tgc': return <TgcDemo />;
        case 'dynamic_range': return <DynamicRangeDemo />;
        case 'processing': return <ProcessingDemo />;
        case 'artifacts': return <ArtifactsDemo />;
        case 'safety': return <SafetyDemo />;
        case 'hemodynamics': return <HemodynamicsDemo />;
        case 'qa': return <QualityAssuranceDemo />;
        case 'resolution': return <ResolutionDemo />;
        case 'harmonics': return <HarmonicsDemo />;
        case 'contrast_agents': return <ContrastAgentsDemo />;
        case 'study_guide': return <StudyGuideDemo />;
        case 'elastography': return <ElastographyDemo />;
        case '3d_4d': return <ThreeDDemo />;
        case 'advanced_artifacts': return <AdvancedArtifactsDemo />;
        case 'knobology': return <KnobologyDemo />;
        case 'biomedical_physics': return <BiomedicalPhysicsDemo />;
        case 'abdominal': return <AbdominalDemo />;
        case 'vascular': return <VascularDemo />;
        case 'msk': return <MSKDemo />;
        case 'cardiac': return <CardiacDemo />;
        case 'jeopardy': return <JeopardyDemo />;
        case 'spi_mock_exam': return <SpiMockExamDemo onNavigate={onNavigate} />;
        case 'clinical_case_simulator': return <ClinicalCaseDemo />;
        case 'ai_history': return <AIHistoryDemo />;
        case 'podcast_studio': return <PodcastStudioDemo />;
        default: return <ComingSoonDemo moduleName={moduleInfo.title} />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#010103] relative selection:bg-[var(--gold-dim)] selection:text-white">
        <AnimatePresence>
            {showSummary && (
                <ModuleCompletionSummary 
                    moduleId={moduleId} 
                    onDashboard={onClose} 
                    onNext={(id) => onNavigate(id)} 
                />
            )}
        </AnimatePresence>

        {showPricing && <PricingModal isOpen={showPricing} onClose={() => setShowPricing(false)} />}

        <motion.div 
            initial={{ y: -40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.6, ease: "circOut" }}
            className="sticky top-0 z-40 w-full bg-[#050505]/90 backdrop-blur-3xl border-b border-white/[0.08] shadow-[0_25px_60px_rgba(0,0,0,0.8)]"
        >
            <div className="max-w-[1700px] mx-auto px-4 sm:px-8 lg:px-16 h-16 sm:h-24 flex items-center justify-between">
                <div className="flex items-center gap-3 sm:gap-10 min-w-0">
                    <button
                        onClick={onClose}
                        className="w-10 h-10 sm:w-14 sm:h-14 rounded-xl sm:rounded-2xl bg-white/[0.03] hover:bg-white/[0.08] flex items-center justify-center border border-white/10 hover:border-[var(--gold)]/50 transition-all group shrink-0 shadow-2xl active:scale-90"
                        title="Back to Command"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={4} stroke="currentColor" className="w-5 h-5 sm:w-6 sm:h-6 text-white/30 group-hover:text-[var(--gold)] transition-colors">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
                        </svg>
                    </button>
                    <div className="h-8 sm:h-12 w-px bg-white/10 hidden sm:block"></div>
                    <div className="min-w-0 flex flex-col justify-center">
                        <div className="flex items-center gap-2 sm:gap-3 text-[8px] sm:text-[11px] font-mono uppercase tracking-[0.2em] sm:tracking-[0.4em] text-white/20 mb-1 sm:mb-1.5 font-black">
                            <span onClick={onClose} className="hover:text-[var(--gold)] cursor-pointer transition-colors">ARCHIVES</span>
                            <span className="text-white/10">//</span>
                            <span className="text-white/60 tracking-[0.2em] truncate">{category}</span>
                        </div>
                        <h1 className="text-sm sm:text-2xl lg:text-3xl font-black text-white leading-none truncate tracking-tighter uppercase crt-phosphor">
                            {moduleInfo.title}
                        </h1>
                    </div>
                </div>
                
                <div className="flex items-center gap-3 sm:gap-8 shrink-0 ml-3 sm:ml-4">
                     <div className="hidden lg:flex items-center gap-4 bg-white/5 px-6 py-3 rounded-2xl border border-white/5 shadow-inner">
                        <div className={`w-2.5 h-2.5 rounded-full shadow-[0_0_12px] animate-pulse ${dbStatus === 'online' ? 'bg-green-500 shadow-green-500/50' : dbStatus === 'syncing' ? 'bg-yellow-500 shadow-yellow-500/50' : 'bg-red-500 shadow-red-500/50'}`} />
                        <span className="text-[10px] font-black text-white/40 uppercase tracking-[0.3em] font-mono">
                            SYNC_{dbStatus.toUpperCase()}
                        </span>
                     </div>
                     <div className={`px-4 py-2 sm:px-6 sm:py-3 rounded-xl sm:rounded-2xl border shadow-2xl transition-all duration-700 ${moduleInfo.status === 'Premium' ? 'text-[var(--gold)] border-[var(--gold)]/40 bg-[var(--gold)]/10 shadow-[0_0_20px_var(--gold-dim)]' : 'text-cyan-400 border-cyan-400/40 bg-cyan-400/10'}`}>
                        <span className="text-[9px] sm:text-[11px] font-black uppercase tracking-[0.3em] sm:tracking-[0.4em] leading-none">{moduleInfo.status}</span>
                    </div>
                </div>
            </div>
        </motion.div>

        <main className="flex-grow p-3 sm:p-8 lg:p-16 max-w-[1700px] mx-auto w-full">
            <motion.div 
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.3 }}
                className="bg-[#0a0a0c] border border-white/5 rounded-[2rem] sm:rounded-[5rem] p-5 sm:p-12 lg:p-20 shadow-[0_60px_120px_-30px_rgba(0,0,0,1)] relative overflow-hidden min-h-[calc(100vh-140px)] sm:min-h-[calc(100vh-180px)] flex flex-col ring-1 ring-white/5"
            >
                 <div className="absolute top-0 right-0 w-[50%] h-[40%] bg-gradient-to-br from-[var(--gold)]/5 to-transparent blur-[180px] pointer-events-none" />
                 <div className="absolute bottom-0 left-0 w-[40%] h-[40%] bg-gradient-to-tr from-cyan-500/5 to-transparent blur-[150px] pointer-events-none" />
                 
                 <div className="relative z-10 demo-content space-y-16 sm:space-y-24 flex-grow">
                    <DemoErrorBoundary>
                        <Suspense fallback={<LoadingSpinner />}>
                            {renderDemoComponent()}
                        </Suspense>
                    </DemoErrorBoundary>
                </div>

                <ModuleNavigation currentModuleId={moduleId} onNavigate={onNavigate} />
            </motion.div>
        </main>
        
        <div className="h-24 sm:h-32 flex items-center justify-center pointer-events-none opacity-[0.03] font-mono text-[9px] sm:text-[11px] uppercase tracking-[2em] font-black">
            ECHOMASTER COMMAND GRID v4.2.1-ELITE_RELEASE
        </div>
    </div>
  );
};

export default ModuleView;