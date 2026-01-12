import React, { useState, useMemo, useEffect, useRef } from 'react';
import { generateJSONResponse, generateTextResponse } from '../../utils/apiService';
import { spiCoursesExpanded } from '../../spi-course-data';
import { ChevronRightIcon, BrainIcon } from '../Icons';
import ControlButton from './ControlButton';
import { AIStudyPlan } from '../../types';
import ConceptCheck from './ConceptCheck';
import { useAIHistory } from '../../contexts/AIHistoryContext';
import { useUser } from '../../contexts/UserContext';
import { useDebounce } from '../../hooks/useDebounce';
import { useSound } from '../../contexts/SoundContext';
import { motion, AnimatePresence } from 'framer-motion';
import { NarrationService } from '../../utils/narrationService';
import { getPregeneratedQuizzes } from '../../data/pregenerated/quizzes';

type BaseTopic = typeof spiCoursesExpanded.courses[0]['modules'][0]['topics'][0];
type Topic = Omit<BaseTopic, 'content'> & { content: React.ReactNode, conceptCheck?: any };
type ModuleType = typeof spiCoursesExpanded.courses[0]['modules'][0];
type Difficulty = 'Beginner' | 'Intermediate' | 'Advanced';


// Helper function to extract plain text from JSX/React Elements for the AI prompt
function extractTextFromContent(content: React.ReactNode): string {
    if (typeof content === 'string') return content;
    if (typeof content === 'number') return String(content);
    if (Array.isArray(content)) return content.map(extractTextFromContent).join(' ');

    if (React.isValidElement(content)) {
        const props = content.props as { children?: React.ReactNode, [key: string]: any };
        if (props.children) {
            return extractTextFromContent(props.children);
        }
    }
    return '';
}

const AIReviewDisplay: React.FC<{ review: AIStudyPlan, moduleTitle: string }> = ({ review, moduleTitle }) => (
    <div className="mt-6 text-left w-full bg-black/40 p-4 rounded-lg border border-yellow-400/30 animate-fade-in">
        <h3 className="text-lg font-bold text-yellow-400 mb-2 text-center">✨ Personalized Review for {moduleTitle}</h3>
        <p className="text-center italic text-white/80 mb-4 text-sm">{review.summary}</p>
        {review.weakAreas.map((area, index) => (
            <div key={index} className="mb-4 pb-2 border-b border-white/10 last:border-b-0">
                <h4 className="font-bold text-white">{index + 1}. Focus On: {area.concept}</h4>
                <p className="text-xs text-white/70 mt-1">{area.explanation}</p>
                <div className="mt-2 bg-yellow-400/10 p-2 rounded-md border border-yellow-400/20">
                    <p className="font-semibold text-yellow-300 text-xs">Key Takeaway:</p>
                    <p className="text-xs text-yellow-200/90">{area.keyTakeaway}</p>
                </div>
            </div>
        ))}
        <p className="text-xs text-white/40 text-right mt-2 font-sans">Powered by Gemini</p>
    </div>
);


// --- Quiz Modal Component ---
const ModuleQuiz: React.FC<{ module: ModuleType; onClose: () => void }> = ({ module, onClose }) => {
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
    const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
    const [showExplanation, setShowExplanation] = useState(false);
    const [score, setScore] = useState(0);
    const [quizFinished, setQuizFinished] = useState(false);
    const [userAnswers, setUserAnswers] = useState<(string | null)[]>(Array(module.quiz?.questions.length ?? 0).fill(null));

    // AI Review State
    const [aiReview, setAiReview] = useState<AIStudyPlan | null>(null);
    const [isReviewLoading, setIsReviewLoading] = useState(false);
    const [reviewError, setReviewError] = useState<string | null>(null);

    // Merge existing questions with pre-generated ones
    const questions = useMemo(() => {
        const existingQuestions = module.quiz?.questions ?? [];
        const pregenerated = getPregeneratedQuizzes(module.id);
        
        if (!pregenerated) return existingQuestions;

        // Map pre-generated questions to match the component's expected format
        const mappedPregenerated = pregenerated.map(q => ({
            id: q.id,
            questionText: q.question,
            options: q.options,
            correctAnswer: q.correctAnswer,
            explanation: q.explanation
        }));

        // Combine unique questions (avoid duplicates if IDs clash, though unlikely)
        const combined = [...existingQuestions];
        mappedPregenerated.forEach(pq => {
            if (!combined.some(eq => eq.id === pq.id)) {
                combined.push(pq);
            }
        });
        
        return combined;
    }, [module.id, module.quiz?.questions]);

    const currentQuestion = questions[currentQuestionIndex];

    const handleAnswer = (answer: string) => {
        if (showExplanation) return;
        setSelectedAnswer(answer);
        const newAnswers = [...userAnswers];
        newAnswers[currentQuestionIndex] = answer;
        setUserAnswers(newAnswers);

        if (answer === currentQuestion.correctAnswer) {
            setScore(prev => prev + 1);
        }
        setShowExplanation(true);
    };

    const handleNext = () => {
        if (currentQuestionIndex < questions.length - 1) {
            setCurrentQuestionIndex(prev => prev + 1);
            setSelectedAnswer(null);
            setShowExplanation(false);
        } else {
            setQuizFinished(true);
        }
    };

    const restartQuiz = () => {
        setCurrentQuestionIndex(0);
        setSelectedAnswer(null);
        setShowExplanation(false);
        setScore(0);
        setQuizFinished(false);
        setUserAnswers(Array(questions.length).fill(null));
        setAiReview(null);
        setReviewError(null);
    };

    const handleGetAiReview = async () => {
        setIsReviewLoading(true);
        setReviewError(null);
        setAiReview(null);

        const incorrectAnswers = questions
            .map((q, i) => ({ ...q, userAnswer: userAnswers[i] }))
            .filter((q) => q.userAnswer !== null && q.userAnswer !== q.correctAnswer);

        if (incorrectAnswers.length === 0) {
            setAiReview({ summary: "Excellent! You answered all questions for this module correctly.", weakAreas: [] });
            setIsReviewLoading(false);
            return;
        }

        const prompt = `You are an expert ultrasound physics tutor. A student just finished a quiz for the module "${module.title}" and answered some questions incorrectly. Based on their errors, provide a concise, personalized study plan in JSON format.

The plan should:
1.  Provide a brief, encouraging summary (1-2 sentences).
2.  Identify 1-2 core "weak areas" based on their errors.
3.  For each weak area:
    - State the concept.
    - Briefly explain its importance.
    - Provide one key takeaway to help them remember.

Do NOT recommend other modules. Focus only on the concepts within this module.

Here are the questions they answered incorrectly:
${JSON.stringify(incorrectAnswers.map(q => ({ question: q.questionText, userAnswer: q.userAnswer, correctAnswer: q.correctAnswer, explanation: q.explanation })))}

Provide only the JSON object in your response.`;

        try {
            const data = await generateJSONResponse(prompt, 'studyPlan');
            const parsedReview: AIStudyPlan = JSON.parse(data.text);
            setAiReview(parsedReview);
        } catch (e) {
            console.error(e);
            setReviewError("Failed to generate your review. Please try again.");
        } finally {
            setIsReviewLoading(false);
        }
    };


    const QuizContent = () => {
        if (quizFinished) {
            const finalScore = (score / questions.length) * 100;
            return (
                <div className="text-center flex flex-col items-center">
                    <h3 className="text-2xl font-bold text-yellow-400">Quiz Complete!</h3>
                    <p className="text-lg mt-4">Your score: <span className="font-bold">{score} / {questions.length}</span> ({(finalScore).toFixed(0)}%)</p>
                    <div className="mt-6 flex justify-center gap-4">
                        <ControlButton onClick={restartQuiz} secondary>Try Again</ControlButton>
                        <ControlButton onClick={onClose}>Close</ControlButton>
                    </div>
                    <div className="mt-6 w-full max-w-lg">
                        <ControlButton onClick={handleGetAiReview} disabled={isReviewLoading}>
                            {isReviewLoading ? "Analyzing..." : "Get AI-Powered Review ✨"}
                        </ControlButton>
                         {reviewError && <p className="text-red-400 mt-2 text-sm">{reviewError}</p>}
                         {aiReview && <AIReviewDisplay review={aiReview} moduleTitle={module.title} />}
                    </div>
                </div>
            );
        }

        if (!currentQuestion) {
            return <div className="text-center">No questions available for this module.</div>;
        }

        return (
            <>
                <h3 className="text-xl font-bold mb-4">Question {currentQuestionIndex + 1} of {questions.length}</h3>
                <p className="mb-6 text-white/90">{currentQuestion.questionText}</p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {currentQuestion.options.map((option, index) => {
                        const isCorrect = option === currentQuestion.correctAnswer;
                        const isSelected = option === selectedAnswer;
                        let buttonClass = 'bg-white/10 border border-white/20 text-white hover:bg-white/20';
                        if (showExplanation) {
                            if (isCorrect) buttonClass = 'bg-green-500/80 border-green-400 text-white';
                            else if (isSelected) buttonClass = 'bg-red-500/80 border-red-400 text-white';
                            else buttonClass = 'bg-white/10 border border-white/20 text-white opacity-60';
                        }
                        return (
                            <button key={index} onClick={() => handleAnswer(option)} disabled={showExplanation} className={`p-4 rounded-lg text-left transition-all duration-300 w-full font-semibold ${buttonClass}`}>
                                {option}
                            </button>
                        );
                    })}
                </div>

                {showExplanation && (
                    <div className="mt-6 p-4 bg-black/30 rounded-lg animate-fade-in">
                        <p className="font-bold text-yellow-400">Explanation:</p>
                        <p className="text-white/80 mt-2">{currentQuestion.explanation}</p>
                        <div className="text-right mt-4">
                            <ControlButton onClick={handleNext}>
                                {currentQuestionIndex < questions.length - 1 ? 'Next Question' : 'Finish Quiz'}
                            </ControlButton>
                        </div>
                    </div>
                )}
            </>
        );
    };

    return (
        <div className="fixed inset-0 bg-black/90 z-[110] flex items-center justify-center p-4 animate-fade-in">
            <div className="bg-gray-800 rounded-lg p-6 sm:p-8 w-full max-w-3xl max-h-[90vh] flex flex-col border border-white/20">
                <header className="flex justify-between items-center mb-6 flex-shrink-0">
                    <h2 className="text-2xl font-bold text-yellow-400">Module {module.id} Quiz</h2>
                    <button onClick={onClose} className="text-2xl text-white/70 hover:text-white">&times;</button>
                </header>
                <div className="overflow-y-auto">
                    <QuizContent />
                </div>
            </div>
        </div>
    );
};


// --- Topic Accordion Component ---
const TopicAccordion: React.FC<{ topic: Topic, setRef: (el: HTMLElement | null) => void, isOpen: boolean, onToggle: () => void }> = ({ topic, setRef, isOpen, onToggle }) => {
    const [simplifiedContent, setSimplifiedContent] = useState<Record<string, { loading: boolean; content: string | null; error: string | null }>>({});
    const [difficulty, setDifficulty] = useState<Difficulty>('Intermediate');
    const { addHistoryItem } = useAIHistory();
    const { playNeuralPulse, playScan } = useSound();
    const narratedRef = useRef(false);

    useEffect(() => {
        if (isOpen) {
            playScan();
            playNeuralPulse();
            
            if (!narratedRef.current) {
                narratedRef.current = true;
                /* FIX: Changed 'Charon' to 'COMMAND' to match valid keys of VOICES in NarrationService */
                NarrationService.narrateText(`Opening briefing for topic: ${topic.title}. Focus on the following exam criteria: ${topic.examFocus}`, 'COMMAND');
            }
        }
    }, [isOpen, topic.title, topic.examFocus]);

    const handleSimplify = async (sectionId: string) => {
        const textToSimplify = extractTextFromContent(topic.content);

        if (!textToSimplify) {
            setSimplifiedContent(prev => ({ ...prev, [sectionId]: { loading: false, content: null, error: 'Could not read content.' } }));
            return;
        }

        setSimplifiedContent(prev => ({ ...prev, [sectionId]: { loading: true, content: null, error: null } }));

        let promptInstruction = '';
        switch (difficulty) {
            case 'Beginner':
                promptInstruction = "Explain the following text like I'm a high school student. Use a simple analogy. Keep it to 2-3 sentences."; break;
            case 'Intermediate':
                promptInstruction = "Explain the following text clearly for a sonography student. Define key technical terms simply."; break;
            case 'Advanced':
                promptInstruction = "Provide a detailed, technical explanation of the following text for a colleague preparing for a board exam. Elaborate on the physics and clinical implications."; break;
        }

        try {
            const data = await generateTextResponse(`${promptInstruction} Do not use markdown.\n\nTEXT TO SIMPLIFY:\n---\n${textToSimplify}`);
            addHistoryItem({ type: 'simplification', content: { originalText: textToSimplify, simplifiedText: data.text, level: difficulty }, context: `Simplification for '${topic.title}'` });
            setSimplifiedContent(prev => ({ ...prev, [sectionId]: { loading: false, content: data.text, error: null } }));
        } catch (error) {
            console.error("Error simplifying content:", error);
            setSimplifiedContent(prev => ({ ...prev, [sectionId]: { loading: false, content: null, error: 'Failed to generate explanation.' } }));
        }
    };

    return (
        <div ref={setRef} id={`topic-${topic.id}`} className="scroll-mt-24 border-b border-white/10 last:border-0 overflow-hidden">
            <button
                onClick={onToggle}
                className="w-full flex justify-between items-center p-5 text-left hover:bg-white/[0.04] transition-all group"
            >
                <div className="flex items-center gap-4">
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors ${isOpen ? 'bg-[var(--gold)] text-black' : 'bg-white/5 text-white/40 group-hover:text-white/80'}`}>
                        <span className="text-[10px] font-black">{topic.id.split('-')[1]}</span>
                    </div>
                    <h4 className={`font-bold transition-colors ${isOpen ? 'text-white' : 'text-white/60 group-hover:text-white/90'}`}>{topic.title}</h4>
                </div>
                <ChevronRightIcon className={`w-5 h-5 transition-transform duration-300 ${isOpen ? 'rotate-90 text-[var(--gold)]' : 'text-white/20'}`} />
            </button>
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="bg-black/30 border-t border-white/5"
                    >
                        {/* Glitch Entrance Effect */}
                        <motion.div 
                            initial={{ opacity: 0.5, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.1, repeat: 2 }}
                            className="p-6 space-y-6"
                        >
                            <div className="text-white/80 whitespace-pre-wrap prose prose-invert max-w-none prose-p:my-2 prose-ul:my-2 prose-li:my-1">
                                {topic.content}
                            </div>
                            
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-4">
                                    <h5 className="text-[10px] font-black text-white/30 uppercase tracking-[0.2em] mb-2">Fundamental Takeaways</h5>
                                    <ul className="space-y-3">
                                        {topic.keyPoints.map((point, index) => (
                                            <li key={index} className="flex gap-3 text-sm text-white/60">
                                                <div className="w-1 h-1 rounded-full bg-[var(--gold)] mt-2 shrink-0" />
                                                {point}
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                                <div className="space-y-4">
                                     <h5 className="text-[10px] font-black text-white/30 uppercase tracking-[0.2em] mb-2">Registry Focus</h5>
                                     <div className="bg-yellow-400/5 p-4 rounded-xl border border-yellow-400/20 relative overflow-hidden">
                                        <div className="absolute top-0 right-0 p-2 opacity-10"><BrainIcon className="w-8 h-8" /></div>
                                        <p className="text-sm text-yellow-200/90 leading-relaxed italic">"{topic.examFocus}"</p>
                                    </div>
                                </div>
                            </div>

                            {topic.conceptCheck && <ConceptCheck {...topic.conceptCheck} />}
                            
                            <div className="mt-8 pt-6 border-t border-white/5 not-prose space-y-6">
                                <div className="flex flex-col gap-4">
                                    <div className="flex items-center justify-between">
                                        <h5 className="text-[10px] font-black text-white/30 uppercase tracking-[0.2em]">Synaptic Optimization</h5>
                                        <div className="flex gap-1">
                                            {(['Beginner', 'Intermediate', 'Advanced'] as Difficulty[]).map(d => (
                                                <button key={d} onClick={() => setDifficulty(d)} className={`px-2 py-0.5 text-[10px] font-bold rounded-full border transition-all ${difficulty === d ? 'bg-yellow-400 text-black border-yellow-400' : 'bg-transparent border-white/10 text-white/40'}`}>{d}</button>
                                            ))}
                                        </div>
                                    </div>
                                    <ControlButton onClick={() => handleSimplify(topic.id)} secondary fullWidth disabled={simplifiedContent[topic.id]?.loading} className="h-12">
                                        {simplifiedContent[topic.id]?.loading ? 'Processing...' : '✨ Neural Simplification'}
                                    </ControlButton>
                                    {simplifiedContent[topic.id]?.content && (
                                        <motion.div 
                                            initial={{ opacity: 0, y: 10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            className="bg-gray-900/60 p-4 rounded-xl border border-yellow-400/20 text-sm text-white/90 leading-relaxed font-medium"
                                        >
                                            <p className="text-[9px] font-black text-yellow-400 uppercase tracking-widest mb-2 flex items-center gap-2">
                                                <span className="w-1.5 h-1.5 rounded-full bg-yellow-400 animate-pulse" />
                                                AI Generated Interpretation
                                            </p>
                                            {simplifiedContent[topic.id].content}
                                        </motion.div>
                                    )}
                                </div>
                                <TopicNotes sectionId={topic.id} />
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

const TopicNotes: React.FC<{ sectionId: string }> = ({ sectionId }) => {
    const { userProfile, updateNote } = useUser();
    const savedNote = userProfile?.notes?.[sectionId] || '';
    const [note, setNote] = useState(savedNote);
    const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved'>('idle');
    const debouncedNote = useDebounce(note, 1000);

    useEffect(() => { setNote(savedNote); }, [savedNote]);
    useEffect(() => {
        if (debouncedNote !== savedNote) {
            setSaveStatus('saving');
            updateNote(sectionId, debouncedNote);
            setTimeout(() => setSaveStatus('saved'), 500);
        }
    }, [debouncedNote, sectionId, updateNote, savedNote]);
    useEffect(() => {
        if (saveStatus === 'saved') {
            const timer = setTimeout(() => setSaveStatus('idle'), 2000);
            return () => clearTimeout(timer);
        }
    }, [saveStatus]);

    return (
        <div className="not-prose">
            <div className="flex justify-between items-center mb-3">
                <h5 className="text-[10px] font-black text-white/30 uppercase tracking-[0.2em]">Personal Field Notes</h5>
                <div className="text-[9px] font-mono text-white/40">
                    {saveStatus === 'saving' && <span className="animate-pulse">Writing to disk...</span>}
                    {saveStatus === 'saved' && <span className="text-green-400">✓ Auto-saved</span>}
                </div>
            </div>
            <textarea value={note} onChange={e => { setNote(e.target.value); setSaveStatus('idle'); }} placeholder="Start typing observation data..." className="w-full h-32 bg-black/40 p-4 rounded-xl text-white border border-white/10 focus:border-[var(--gold)]/40 focus:bg-black/60 focus:outline-none text-sm resize-none transition-all placeholder:text-white/10" />
        </div>
    );
};


// --- Table of Contents Component ---
const ModuleTableOfContents: React.FC<{
    topics: Topic[];
    activeTopicId: string | null;
    openTopicId: string | null;
    setOpenTopicId: (id: string | null) => void;
}> = ({ topics, activeTopicId, openTopicId, setOpenTopicId }) => {
    const handleNavClick = (event: React.MouseEvent<HTMLAnchorElement>, topicId: string) => {
        event.preventDefault();
        setOpenTopicId(topicId);
        document.getElementById(`topic-${topicId}`)?.scrollIntoView({ behavior: 'smooth' });
    };

    return (
        <nav className="flex flex-col gap-1">
            {topics.map(topic => (
                <a
                    key={topic.id}
                    href={`#topic-${topic.id}`}
                    onClick={(e) => handleNavClick(e, topic.id)}
                    className={`block px-4 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${
                        openTopicId === topic.id
                            ? 'bg-[var(--gold)] text-black shadow-lg shadow-[var(--gold)]/20'
                            : 'text-white/40 hover:bg-white/5 hover:text-white'
                    }`}
                >
                    {topic.title}
                </a>
            ))}
        </nav>
    );
};


// --- Main Course Detail Component ---
const CourseDetailDemo: React.FC = () => {
    const { courseId } = { courseId: 'spi-main' }; // Mock useParams
    const course = useMemo(() => spiCoursesExpanded.courses.find(c => c.id === courseId), [courseId]);
    
    const [selectedModule, setSelectedModule] = useState(course?.modules[0]);
    const [activeQuizModule, setActiveQuizModule] = useState<ModuleType | null>(null);
    const [activeTopicId, setActiveTopicId] = useState<string | null>(null);
    const [openTopicId, setOpenTopicId] = useState<string | null>(null);
    const topicRefs = useRef<Record<string, HTMLElement | null>>({});

    const { playClick, playNeuralPulse } = useSound();

    useEffect(() => {
        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        setActiveTopicId(entry.target.id.replace('topic-', ''));
                    }
                });
            },
            { rootMargin: '-20% 0px -80% 0px', threshold: 0 }
        );

        const currentRefs = topicRefs.current;
        Object.values(currentRefs).forEach(el => {
            if (el instanceof Element) observer.observe(el);
        });

        return () => {
             Object.values(currentRefs).forEach(el => {
                if (el instanceof Element) observer.unobserve(el);
            });
        };
    }, [selectedModule]);

    if (!course || !selectedModule) {
        return (
            <div className="text-center">
                <h2 className="text-2xl font-bold text-red-500">Course Not Found</h2>
                <p className="text-white/70">The requested course could not be found.</p>
            </div>
        );
    }
    
    return (
        <div className="max-w-7xl mx-auto px-4 py-12">
            <header className="text-center mb-12">
                <h2 className="text-4xl sm:text-5xl font-black text-white tracking-tighter uppercase mb-4">{course.title}</h2>
                <p className="text-white/40 max-w-2xl mx-auto text-sm sm:text-base font-medium">{course.description}</p>
            </header>
            
             <div className="flex justify-center flex-wrap gap-2 mb-12">
                {course.modules.map(module => (
                    <button
                        key={module.id}
                        onClick={() => { playClick(); playNeuralPulse(); setSelectedModule(module); setOpenTopicId(null); }}
                        className={`px-5 py-2 rounded-full text-[10px] font-black uppercase tracking-widest transition-all ${
                            selectedModule.id === module.id
                                ? 'bg-[var(--gold)] text-black shadow-[0_0_20px_rgba(212,175,55,0.3)]'
                                : 'bg-white/5 text-white/40 hover:bg-white/10 hover:text-white'
                        }`}
                    >
                        Module {module.id}
                    </button>
                ))}
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
                <aside className="hidden lg:block lg:col-span-3">
                    <div className="sticky top-24 space-y-6">
                        <div className="bg-white/[0.02] p-6 rounded-3xl border border-white/5 backdrop-blur-md">
                            <h3 className="font-black text-[10px] text-white/20 uppercase tracking-[0.3em] mb-6 px-2 flex items-center gap-2">
                                <span className="w-1 h-1 bg-[var(--gold)] rounded-full" />
                                Topic Matrix
                            </h3>
                            <ModuleTableOfContents 
                                topics={selectedModule.topics as Topic[]} 
                                activeTopicId={activeTopicId} 
                                openTopicId={openTopicId}
                                setOpenTopicId={setOpenTopicId}
                            />
                        </div>
                    </div>
                </aside>

                <main className="lg:col-span-9">
                    <div className="bg-[#0a0a0a] rounded-[2.5rem] border border-white/10 shadow-2xl overflow-hidden animate-fade-in ring-1 ring-white/5">
                        <div className="p-8 sm:p-10 border-b border-white/5 bg-white/[0.02]">
                            <span className="text-[10px] font-black text-[var(--gold)] uppercase tracking-[0.4em] mb-4 block">Archive Section 0{selectedModule.id}</span>
                            <h3 className="text-3xl sm:text-4xl font-black text-white tracking-tighter uppercase">{selectedModule.title}</h3>
                            <p className="text-white/40 mt-3 text-sm leading-relaxed">{selectedModule.description}</p>
                        </div>
                        <div className="bg-black/20">
                            {selectedModule.topics.map(topic => (
                                <TopicAccordion
                                    key={topic.id}
                                    topic={topic as Topic}
                                    setRef={(el) => (topicRefs.current[topic.id] = el)}
                                    isOpen={openTopicId === topic.id}
                                    onToggle={() => {
                                        playClick();
                                        setOpenTopicId(openTopicId === topic.id ? null : topic.id);
                                    }}
                                />
                            ))}
                        </div>
                        {selectedModule.quiz?.questions && selectedModule.quiz.questions.length > 0 && (
                            <div className="p-10 bg-white/[0.01] flex flex-col items-center border-t border-white/5">
                                <p className="text-[10px] font-black text-white/20 uppercase tracking-[0.4em] mb-6">Subject Verification Required</p>
                                <ControlButton onClick={() => { playClick(); setActiveQuizModule(selectedModule); }} className="h-16 px-10 shadow-2xl">
                                    <div className="flex items-center gap-3">
                                        <BrainIcon className="w-6 h-6" />
                                        <span className="font-black uppercase tracking-widest">Execute Module 0{selectedModule.id} Quiz</span>
                                    </div>
                                </ControlButton>
                            </div>
                        )}
                    </div>
                </main>
            </div>
            {activeQuizModule && <ModuleQuiz module={activeQuizModule} onClose={() => setActiveQuizModule(null)} />}
        </div>
    );
}

export default CourseDetailDemo;
