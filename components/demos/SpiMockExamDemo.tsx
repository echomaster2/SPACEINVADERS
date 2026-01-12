import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useUser } from '../../contexts/UserContext';
import { useAIHistory } from '../../contexts/AIHistoryContext';
import { AIQuizQuestion, AIStudyPlan, DemoId } from '../../types';
import { MOCK_EXAM_QUESTIONS } from '../../mockExamQuestions';
import { COURSE_MODULES } from '../../constants';
import ControlButton from './ControlButton';
import NarrativeTerminal from '../NarrativeTerminal';
import { motion, AnimatePresence } from 'framer-motion';
import { useSound } from '../../contexts/SoundContext';
import { BrainIcon } from '../Icons';
import { generateJSONResponse } from '../../utils/apiService';

type ExamState = 'start' | 'running' | 'paused' | 'finished';
type ViewMode = 'exam' | 'review';

const shuffleArray = (array: AIQuizQuestion[]): AIQuizQuestion[] => {
    const newArray = [...array];
    for (let i = newArray.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
    }
    return newArray;
};

const formatTime = (totalSeconds: number): string => {
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
};

interface SpiMockExamDemoProps {
    onNavigate?: (moduleId: DemoId) => void;
}

const SpiMockExamDemo: React.FC<SpiMockExamDemoProps> = ({ onNavigate }) => {
    const { setSpiMockExamScore, markModuleAsCompleted, awardAchievement } = useUser();
    const { addHistoryItem } = useAIHistory();
    const { playClick, playSuccess, playError, playWhoosh } = useSound();
    const [examState, setExamState] = useState<ExamState>('start');
    const [questions, setQuestions] = useState<AIQuizQuestion[]>([]);
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
    const [userAnswers, setUserAnswers] = useState<(string | null)[]>(Array(MOCK_EXAM_QUESTIONS.length).fill(null));
    const [flaggedQuestions, setFlaggedQuestions] = useState<number[]>([]);
    const [timeLeft, setTimeLeft] = useState(2 * 60 * 60); // 2 hours in seconds
    const [viewMode, setViewMode] = useState<ViewMode>('exam');
    const [showGrid, setShowGrid] = useState(false);
    
    // State for AI Review
    const [aiReview, setAiReview] = useState<AIStudyPlan | null>(null);
    const [isReviewLoading, setIsReviewLoading] = useState(false);
    const [reviewError, setReviewError] = useState<string | null>(null);

    const startExam = () => {
        playWhoosh();
        const shuffledQuestions = shuffleArray(MOCK_EXAM_QUESTIONS);
        setQuestions(shuffledQuestions);
        setUserAnswers(Array(shuffledQuestions.length).fill(null));
        setFlaggedQuestions([]);
        setCurrentQuestionIndex(0);
        setTimeLeft(2 * 60 * 60); // 2 hours
        setExamState('running');
        setViewMode('exam');
        setAiReview(null);
        setReviewError(null);
    };

    const finishExam = useCallback(() => {
        playSuccess();
        setExamState('finished');
        let score = 0;
        questions.forEach((q, index) => {
            if (q.correctAnswer === userAnswers[index]) {
                score++;
            }
        });
        const percentage = (score / questions.length) * 100;
        setSpiMockExamScore(percentage);
        markModuleAsCompleted('spi_mock_exam');
        awardAchievement('spi_mock_exam');
    }, [questions, userAnswers, setSpiMockExamScore, markModuleAsCompleted, awardAchievement, playSuccess]);
    
    const handleGetAiReview = async () => {
        playClick();
        setIsReviewLoading(true);
        setReviewError(null);
        setAiReview(null);

        const incorrectAnswers = questions.map((q, i) => ({ ...q, userAnswer: userAnswers[i] })).filter((q, i) => userAnswers[i] !== null && userAnswers[i] !== q.correctAnswer);

        if (incorrectAnswers.length === 0) {
            setAiReview({ summary: "Absolute Cognitive Synchronization. You have mastered the entire grid.", weakAreas: [] });
            setIsReviewLoading(false);
            return;
        }

        const prompt = `You are Harvey, the expert tactical AI mentor. A sonographer just finished their SPI audit. 
        TELL A STORY of their results. Address the user as Operator.
        Based on these incorrect entries: ${JSON.stringify(incorrectAnswers.map(q => ({ question: q.question, userAnswer: q.userAnswer, explanation: q.explanation })))}
        
        FORMAT: Respond in JSON.
        Summary should be a cinematic "Mission Outcome" story (2 sentences).
        WeakAreas should be identified with "concept" titles like "The Doppler Shadow" or "The Resolution Barrier".
        Provide technical explanations as "Tactical Observations" and MNEMONICS as "Cognitive Hacks".`;

        try {
            const data = await generateJSONResponse(prompt, 'studyPlan');
            const parsedReview: AIStudyPlan = JSON.parse(data.text);
            setAiReview(parsedReview);
            playSuccess();
        } catch (e) {
            console.error(e);
            playError();
            setReviewError("Signal error during narrative generation.");
        } finally {
            setIsReviewLoading(false);
        }
    };

    useEffect(() => {
        if (examState === 'running' && viewMode === 'exam') {
            const timer = setInterval(() => {
                setTimeLeft(prev => {
                    if (prev <= 1) {
                        clearInterval(timer);
                        finishExam();
                        return 0;
                    }
                    return prev - 1;
                });
            }, 1000);
            return () => clearInterval(timer);
        }
    }, [examState, viewMode, finishExam]);

    const handleAnswerSelect = (answer: string) => {
        playClick();
        const newAnswers = [...userAnswers];
        newAnswers[currentQuestionIndex] = answer;
        setUserAnswers(newAnswers);
    };

    const toggleFlag = () => {
        playClick();
        setFlaggedQuestions(prev =>
            prev.includes(currentQuestionIndex)
                ? prev.filter(qIndex => qIndex !== currentQuestionIndex)
                : [...prev, currentQuestionIndex]
        );
    };
    
    const goToQuestion = (index: number) => {
        if (index >= 0 && index < questions.length) {
            playClick();
            setCurrentQuestionIndex(index);
            setShowGrid(false);
        }
    };
    
    const currentQuestion = questions[currentQuestionIndex];
    const scoreValue = useMemo(() => {
        return userAnswers.reduce((acc, answer, index) => {
            if (questions[index]?.correctAnswer === answer) {
                return acc + 1;
            }
            return acc;
        }, 0);
    }, [userAnswers, questions]);

    if (examState === 'start') {
        return (
            <div className="flex flex-col items-center justify-center h-full text-center p-4 sm:p-8 bg-white/5 rounded-2xl">
                <h2 className="text-2xl sm:text-3xl font-bold text-yellow-400">SPI Mock Exam Simulation</h2>
                <p className="text-base sm:text-lg text-white/80 max-w-2xl mx-auto mb-6 sm:mb-8">
                    This is a full-length mock exam designed to simulate the official Sonography Principles & Instrumentation (SPI) test environment.
                </p>
                <div className="bg-gray-800/50 p-4 sm:p-6 rounded-lg border border-white/10 text-left space-y-3 mb-6 sm:mb-8 text-sm sm:text-base">
                    <p><strong><span className="text-yellow-300">Questions:</span></strong> {MOCK_EXAM_QUESTIONS.length} multiple-choice questions</p>
                    <p><strong><span className="text-yellow-300">Time Limit:</span></strong> 2 hours</p>
                    <p><strong><span className="text-yellow-300">Instructions:</span></strong> Answer each question to the best of your ability. You can flag questions to review later. Your score will be calculated upon completion.</p>
                </div>
                <ControlButton onClick={startExam}>Begin Exam</ControlButton>
            </div>
        );
    }
    
    if (examState === 'finished') {
        return (
            <div className="flex flex-col items-center justify-center h-full text-center p-4 sm:p-8 bg-white/5 rounded-2xl overflow-y-auto">
                <h2 className="text-3xl font-bold text-yellow-400 uppercase tracking-tighter mb-4">Tactical Synchronization Complete</h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 text-white max-w-3xl w-full mb-8">
                    <div className="bg-gray-800/50 p-6 rounded-lg border border-white/5"><p className="text-4xl font-bold text-green-400">{scoreValue}</p><p className="text-[10px] text-white/30 uppercase mt-1">Confirmed</p></div>
                    <div className="bg-gray-800/50 p-6 rounded-lg border border-white/5"><p className="text-4xl font-bold text-red-400">{questions.length - scoreValue}</p><p className="text-[10px] text-white/30 uppercase mt-1">Deficient</p></div>
                    <div className="bg-gray-800/50 p-6 rounded-lg border border-white/5"><p className="text-4xl font-bold text-yellow-400">{((scoreValue / questions.length) * 100).toFixed(1)}%</p><p className="text-[10px] text-white/30 uppercase mt-1">Sync Yield</p></div>
                </div>
                <div className="flex gap-4 flex-wrap justify-center mb-12">
                    {/* Fixed setView to setViewMode */}
                    <ControlButton onClick={() => { playClick(); setViewMode('review'); setCurrentQuestionIndex(0); setExamState('running'); }}>Manually Review Logs</ControlButton>
                    <ControlButton onClick={startExam} secondary>Restart Sequence</ControlButton>
                </div>

                <div className="w-full flex flex-col items-center">
                    <ControlButton onClick={handleGetAiReview} disabled={isReviewLoading} className="h-16 px-16 shadow-2xl bg-[var(--gold)] text-black font-black">
                        {isReviewLoading ? "Synchronizing Narrative..." : "✨ INITIALIZE MISSION DEBRIEF"}
                    </ControlButton>
                    {reviewError && <p className="text-red-400 mt-2 text-sm">{reviewError}</p>}
                </div>

                <AnimatePresence>
                    {aiReview && (
                        <NarrativeTerminal 
                            title="SPI Post-Mission DEBRIEF"
                            summary={aiReview.summary}
                            sections={aiReview.weakAreas.map(wa => ({
                                title: wa.concept,
                                content: wa.explanation + " Recommended Protocol: " + wa.keyTakeaway,
                                type: 'logic'
                            }))}
                            onClose={() => setAiReview(null)}
                        />
                    )}
                </AnimatePresence>
            </div>
        );
    }

    return (
        <div className="flex flex-col h-full max-w-5xl mx-auto">
            <div className="flex-shrink-0 flex justify-between items-center p-4 bg-gray-900/50 rounded-t-2xl border-b border-white/10">
                <div className="flex items-center gap-4">
                    <h2 className="text-lg font-bold text-yellow-400">SPI Mock Exam</h2>
                    <span className="text-sm bg-white/10 px-3 py-1 rounded-full">{currentQuestionIndex + 1} / {questions.length}</span>
                </div>
                <div className="flex items-center gap-4">
                    <span className="font-mono text-lg">{formatTime(timeLeft)}</span>
                    <ControlButton onClick={() => { playClick(); setExamState('paused'); }} secondary>Pause</ControlButton>
                </div>
            </div>
            
            {showGrid && (
                 <div className="absolute inset-0 bg-black/80 z-20 flex justify-center items-center p-4" onClick={() => { playClick(); setShowGrid(false); }}>
                    <div className="bg-gray-800 p-4 sm:p-6 rounded-lg grid grid-cols-5 sm:grid-cols-10 gap-2 max-w-2xl max-h-[80vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
                        {questions.map((_, index) => {
                            const isAnswered = userAnswers[index] !== null;
                            const isFlagged = flaggedQuestions.includes(index);
                            return (
                                <button
                                    key={index}
                                    onClick={() => goToQuestion(index)}
                                    className={`w-10 h-10 rounded-md flex items-center justify-center font-bold ${
                                        currentQuestionIndex === index ? 'bg-yellow-500 text-black' : 
                                        isFlagged ? 'bg-cyan-500/50' : 
                                        isAnswered ? 'bg-gray-600' : 'bg-gray-700 hover:bg-gray-600'
                                    }`}
                                >
                                    {index + 1}
                                </button>
                            )
                        })}
                    </div>
                </div>
            )}
            
            <div className="flex-grow p-6 bg-white/5 overflow-y-auto">
                {currentQuestion && (
                    <>
                        <p className="mb-6 text-white/90 text-lg leading-relaxed">{currentQuestion.question}</p>
                        <div className="space-y-4">
                            {currentQuestion.options.map((option, index) => {
                                const isSelected = userAnswers[currentQuestionIndex] === option;
                                const isCorrect = currentQuestion.correctAnswer === option;
                                let buttonClass = 'bg-white/10 border border-white/20 hover:bg-white/20';
                                if (viewMode === 'review') {
                                     if(isCorrect) buttonClass = 'bg-green-500/80 border-green-400 text-white';
                                     else if(isSelected && !isCorrect) buttonClass = 'bg-red-500/80 border-red-400 text-white';
                                     else buttonClass = 'bg-white/10 border border-white/20 text-white opacity-60';
                                } else if(isSelected) {
                                    buttonClass = 'bg-yellow-400/20 border-yellow-400 text-yellow-300';
                                }
                                return (
                                    <button 
                                        key={index}
                                        onClick={() => {
                                            if (viewMode === 'exam') handleAnswerSelect(option);
                                            else {
                                                if (isCorrect) playSuccess();
                                                else playError();
                                            }
                                        }}
                                        className={`p-4 rounded-lg text-left transition-all duration-300 w-full font-semibold ${buttonClass}`}
                                    >
                                        {option}
                                    </button>
                                )
                            })}
                        </div>
                         {viewMode === 'review' && (
                             <div className="mt-6 p-4 bg-gray-800/50 rounded-lg animate-fade-in">
                                <p className="font-bold text-yellow-400">Explanation:</p>
                                <p className="text-white/80 mt-2">{currentQuestion.explanation}</p>
                            </div>
                         )}
                    </>
                )}
            </div>

            <div className="flex-shrink-0 flex flex-col sm:flex-row justify-between items-center p-4 bg-gray-900/50 rounded-b-2xl border-t border-white/10 gap-4 sm:gap-0">
                <div className="flex gap-2 w-full sm:w-auto justify-between sm:justify-start">
                    <ControlButton onClick={toggleFlag} secondary>
                        <span className={flaggedQuestions.includes(currentQuestionIndex) ? 'text-cyan-400' : ''}>
                           🚩 {flaggedQuestions.includes(currentQuestionIndex) ? 'Flagged' : 'Flag'}
                        </span>
                    </ControlButton>
                    <ControlButton onClick={() => { playClick(); setShowGrid(true); }} secondary>Grid</ControlButton>
                </div>
                <div className="flex gap-2 w-full sm:w-auto justify-between sm:justify-end">
                    <ControlButton onClick={() => goToQuestion(currentQuestionIndex - 1)} disabled={currentQuestionIndex === 0} secondary>Previous</ControlButton>
                    {viewMode === 'exam' && currentQuestionIndex === questions.length - 1 ? (
                        <ControlButton onClick={() => {if(window.confirm('Finish exam?')) finishExam()}}>Finish Exam</ControlButton>
                    ) : (
                        <ControlButton onClick={() => goToQuestion(currentQuestionIndex + 1)} disabled={currentQuestionIndex === questions.length - 1}>Next</ControlButton>
                    )}
                </div>
            </div>
        </div>
    );
};

export default SpiMockExamDemo;
