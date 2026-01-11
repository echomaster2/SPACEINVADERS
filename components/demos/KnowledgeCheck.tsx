
import React, { useState } from 'react';
import DemoSection from './DemoSection';
import { useUser } from '../../contexts/UserContext';
import { DemoId } from '../../types';
import { useSound } from '../../contexts/SoundContext';

interface KnowledgeCheckProps {
  moduleId?: DemoId;
  question: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
}

const KnowledgeCheck: React.FC<KnowledgeCheckProps> = ({ moduleId, question, options, correctAnswer, explanation }) => {
  const { markModuleAsCompleted, awardAchievement, addXp, addTokens, updateMissionProgress } = useUser();
  const { playSuccess, playError } = useSound();
  const [selected, setSelected] = useState<string | null>(null);
  const [showResult, setShowResult] = useState(false);

  const handleSelect = (option: string) => {
    if (showResult) return;
    setSelected(option);
    setShowResult(true);

    const isCorrect = option === correctAnswer;
    if (isCorrect) {
        playSuccess();
        addXp(100);
        addTokens(2);
        updateMissionProgress('quiz', 1);
        if (moduleId) {
            markModuleAsCompleted(moduleId);
            awardAchievement(moduleId);
        }
    } else {
        playError();
    }
  };
  
  const handleReset = () => {
    setSelected(null);
    setShowResult(false);
  }

  return (
    <DemoSection title="🧠 Knowledge Check" description="Test your understanding. Earn 100 XP for correct answers.">
      <p className="font-semibold text-white/90 mb-4">{question}</p>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {options.map(option => {
          const isCorrect = option === correctAnswer;
          const isSelected = option === selected;
          let buttonClass = 'bg-white/10 border border-white/20 text-white hover:bg-white/20';
          if (showResult) {
            if (isCorrect) buttonClass = 'bg-green-500/20 border-green-500 text-green-300 shadow-[0_0_20px_rgba(34,197,94,0.2)]';
            else if (isSelected) buttonClass = 'bg-red-500/20 border-red-500 text-red-300';
            else buttonClass = 'bg-white/10 border border-white/20 text-white opacity-50';
          }
          return (
            <button key={option} onClick={() => handleSelect(option)} disabled={showResult} className={`p-3 rounded-lg text-left transition-all duration-300 w-full ${buttonClass}`}>
              {option}
            </button>
          );
        })}
      </div>
      {showResult && (
        <div className="mt-4 p-4 bg-gray-800/50 rounded-lg animate-fade-in border border-white/10">
          <div className="flex justify-between items-start mb-2">
            <p className="font-bold text-[#d4af37]">Explanation:</p>
            {selected === correctAnswer && (
              <span className="text-[10px] font-black text-green-400 uppercase tracking-widest">+100 XP GAINED</span>
            )}
          </div>
          <p className="text-white/80 text-sm">{explanation}</p>
           <div className="text-right mt-2">
            <button onClick={handleReset} className="text-xs bg-white/10 text-white px-3 py-1.5 rounded-lg hover:bg-white/20 transition-colors">Try another question</button>
          </div>
        </div>
      )}
    </DemoSection>
  );
};

export default KnowledgeCheck;