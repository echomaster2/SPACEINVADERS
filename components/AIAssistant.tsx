import React, { useState, useEffect, useRef } from 'react';
import { CourseModuleData } from '../types';
import { motion, AnimatePresence } from 'framer-motion';
import EchoBotMascot from './EchoBotMascot';
import { useUser } from '../contexts/UserContext';
import { SparklesIcon, BrainIcon, TargetIcon, ChevronRightIcon, SpeakerWaveIcon, ListBulletIcon, CheckBadgeIcon } from './Icons';
import LiveVoiceLink from './LiveVoiceLink';
import { useAIAssistant } from '../contexts/AIAssistantContext';
import { useSound } from '../contexts/SoundContext';
import { generateChatResponse, generateJSONResponse } from '../utils/apiService';
import { getPregeneratedMnemonics } from '../data/pregenerated/mnemonics';

interface AIAssistantProps {
  activeModule: CourseModuleData | null;
}

type GroundingSource = {
  uri: string;
  title: string;
};

type ChatMessage = {
  role: 'user' | 'model';
  content: string;
  thinking?: string;
  sources?: GroundingSource[];
  isError?: boolean;
  isQuotaError?: boolean;
  contextLabel?: string;
  timestamp: number;
  mnemonics?: { title: string, code: string, explanation: string }[];
};

const getModuleContent = (activeModule: CourseModuleData | null): string => {
    if (!activeModule) return "The Operator is currently on the main command dashboard.";
    return `
      CURRENT ACTIVE MODULE: ${activeModule.title}
      MISSION DESCRIPTION: ${activeModule.description}
      KEY SYSTEM FEATURES: ${activeModule.features.join(', ')}
      CLEARANCE LEVEL: ${activeModule.status}
    `;
};

const AIAssistant: React.FC<AIAssistantProps> = ({ activeModule }) => {
  const { isOpen, setIsOpen, lastQuestion, contextLabel, clearTrigger, setIsThinking } = useAIAssistant();
  const { playClick, playWhoosh, playNeuralPulse, playError, playSuccess } = useSound();
  const [isVoiceActive, setIsVoiceActive] = useState(false);
  const [history, setHistory] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [expandedThinking, setExpandedThinking] = useState<number | null>(null);
  const [mnemonics, setMnemonics] = useState<any[] | null>(null);
  
  const chatEndRef = useRef<HTMLDivElement>(null);
  const { logActivity, addToVault } = useUser();

  // Sync internal loading with global thinking context
  useEffect(() => {
    setIsThinking(isLoading);
  }, [isLoading, setIsThinking]);

  const suggestions = [
    { label: "Doppler principles", prompt: "Perform a step-by-step first-principles breakdown of Doppler physics." },
    { label: "Safety protocols", prompt: "Search for the latest safety guidelines on Mechanical Index limits for fetal scanning." },
    { label: "Memory aids", prompt: "Create an advanced mnemonic for the types of attenuation." },
  ];

  useEffect(() => {
    if (lastQuestion) {
      handleSend(lastQuestion, contextLabel || undefined);
      clearTrigger();
    }
  }, [lastQuestion, contextLabel, clearTrigger]);

  useEffect(() => {
    if (isOpen) chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [history, isLoading, isOpen]);

  const handleGenerateMnemonic = async () => {
      if (!activeModule || isLoading) return;
      playClick();
      setIsLoading(true);
      const topic = activeModule.title;
      
      logActivity('system_boot', `Requesting Tactical Mnemonic: ${topic}`);

      // Check for pre-generated mnemonics first
      const pregenerated = getPregeneratedMnemonics(activeModule.id);
      if (pregenerated) {
          // Simulate network delay for effect
          await new Promise(resolve => setTimeout(resolve, 800));
          setMnemonics(pregenerated);
          setHistory(prev => [...prev, {
              role: 'model',
              content: `Mnemonic Protocol initialized for ${topic}. Tactical memory aids deployed to current stream.`,
              timestamp: Date.now(),
              mnemonics: pregenerated
          }]);
          setIsLoading(false);
          playSuccess();
          return;
      }

      try {
          const prompt = `Generate 3 creative, tactical-themed mnemonics to help an ultrasound student remember the key concepts of: ${topic}. 
              Module Context: ${activeModule.description}.
              Focus on board-exam relevant criteria. Respond in JSON format.`;

          const data = await generateJSONResponse(prompt, 'mnemonics');
          const generatedMnemonics = JSON.parse(data.text);
          
          setHistory(prev => [...prev, {
              role: 'model',
              content: `Mnemonic Protocol initialized for ${topic}. Tactical memory aids deployed to current stream.`,
              timestamp: Date.now(),
              mnemonics: generatedMnemonics
          }]);
          setMnemonics(generatedMnemonics);
          
          generatedMnemonics.forEach((m: any) => {
              addToVault({
                  title: `Mnemonic: ${m.title}`,
                  content: `${m.code}\n\n${m.explanation}`,
                  type: 'mnemonic'
              });
          });
          playSuccess();

      } catch (e) {
          console.error(e);
          playError();
      } finally {
          setIsLoading(false);
      }
  };

  const handleSend = async (customPrompt?: string, forcedContext?: string) => {
    const messageToSend = customPrompt || input;
    if (!messageToSend.trim() || isLoading) return;
    
    playWhoosh();
    playClick();

    const newHistory: ChatMessage[] = [...history, { 
      role: 'user', 
      content: messageToSend, 
      contextLabel: forcedContext,
      timestamp: Date.now()
    }];

    setHistory(newHistory);
    setInput('');
    setIsLoading(true);

    try {
        const systemInstruction = `
          You are Harvey, the hyper-intelligent AI tactical guide for the EchoMaster Ultrasound Academy.
          Address the user as "Operator". Your persona is elite, technically precise, and futuristic.
          You have access to Google Search; use it for any questions regarding recent clinical news or verified board criteria.
          
          TACTICAL CONTEXT:
          ${getModuleContent(activeModule)}
          
          OPERATIONAL RULES:
          1. Prioritize physical first principles (acoustic variables, impedance, wave-matter interaction).
          2. If asked to simplify, use a "High-Fidelity Analogy" system.
          3. Use Google Search grounding to cite your sources when explaining clinical standards.
          4. Always present data in a HUD-optimized format. Use technical jargon appropriately.
        `;

        const apiHistory = newHistory.map(h => ({
            role: h.role,
            parts: [{ text: h.content }]
        })).slice(0, -1); // Exclude the message we are about to send if we were using stateless

        // Actually, for a chat app, we should pass previous history + current message.
        // My `generateChatResponse` takes `message` and `history`.
        // The `history` passed to Gemini should NOT include the current message in the history array, 
        // as `sendMessage` takes the current message.
        
        const geminiHistory = newHistory.slice(0, -1).map(h => ({
            role: h.role,
            parts: [{ text: h.content }]
        }));

        const data = await generateChatResponse(messageToSend, geminiHistory, systemInstruction);
        
        setHistory(prev => [...prev, { 
          role: 'model', 
          content: data.text, 
          sources: data.sources || [], 
          timestamp: Date.now() 
        }]);
        
        playNeuralPulse();

    } catch (e) {
        console.error("AI Error:", e);
        playError();
        setHistory(prev => [...prev, { role: 'model', content: "Connection to tactical mainframe lost.", isError: true, timestamp: Date.now() }]);
    } finally {
        setIsLoading(false);
    }
  };

  // ... (Render logic remains mostly same, need to ensure I copy it or just overwrite with what I have read)
  // Since I read the file, I can reconstruct the render part or use SearchReplace if I was confident. 
  // Given the complexity of the render (JSX), I'll try to preserve it by reading the rest of the file first?
  // No, I have the read result up to line 200, but the file is likely longer.
  // I should use `Write` to overwrite the whole file ONLY if I am sure I have the full content.
  // The `Read` tool output was truncated at line 200. I need to read the rest.
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0, x: '100%' }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: '100%' }}
          transition={{ type: "spring", stiffness: 300, damping: 30 }}
          className="fixed top-0 right-0 h-full w-full sm:w-[450px] bg-slate-900/95 backdrop-blur-xl border-l border-cyan-500/30 shadow-2xl z-50 flex flex-col"
        >
          {/* Header */}
          <div className="p-4 border-b border-cyan-500/20 flex items-center justify-between bg-slate-900/50">
            <div className="flex items-center gap-3">
              <EchoBotMascot size="sm" isThinking={isLoading} />
              <div>
                <h2 className="text-cyan-400 font-bold tracking-wider flex items-center gap-2">
                  HARVEY <span className="text-xs bg-cyan-900/50 text-cyan-300 px-2 py-0.5 rounded border border-cyan-500/30">v3.0</span>
                </h2>
                <p className="text-xs text-slate-400">Tactical Neural Interface</p>
              </div>
            </div>
            <button 
              onClick={() => setIsOpen(false)}
              className="p-2 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-white transition-colors"
            >
              <ChevronRightIcon className="w-5 h-5" />
            </button>
          </div>

          {/* Chat Area */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-thin scrollbar-thumb-cyan-900/50">
            {history.length === 0 && (
              <div className="text-center mt-10 space-y-6">
                <div className="w-20 h-20 bg-cyan-500/10 rounded-full mx-auto flex items-center justify-center animate-pulse">
                  <BrainIcon className="w-10 h-10 text-cyan-400" />
                </div>
                <div className="space-y-2">
                  <p className="text-slate-300 font-medium">Systems Online. Ready for Query.</p>
                  <p className="text-sm text-slate-500 max-w-[250px] mx-auto">
                    Ask about physics principles, request safety protocols, or generate study aids.
                  </p>
                </div>
                
                <div className="grid grid-cols-1 gap-2 max-w-[300px] mx-auto">
                  {suggestions.map((s, i) => (
                    <button
                      key={i}
                      onClick={() => handleSend(s.prompt)}
                      className="text-left text-xs p-3 bg-slate-800/50 hover:bg-cyan-900/20 border border-slate-700 hover:border-cyan-500/50 rounded-lg transition-all group"
                    >
                      <span className="text-cyan-400 font-bold block mb-1 group-hover:text-cyan-300">{s.label}</span>
                      <span className="text-slate-400 group-hover:text-slate-300">{s.prompt}</span>
                    </button>
                  ))}
                  <button
                     onClick={handleGenerateMnemonic}
                     className="text-left text-xs p-3 bg-indigo-900/20 hover:bg-indigo-900/40 border border-indigo-500/30 hover:border-indigo-400/50 rounded-lg transition-all group"
                  >
                       <span className="text-indigo-400 font-bold block mb-1 group-hover:text-indigo-300 flex items-center gap-2">
                           <SparklesIcon className="w-3 h-3" /> Generate Mnemonics
                       </span>
                       <span className="text-slate-400 group-hover:text-slate-300">Create memory aids for {activeModule?.title || 'current topic'}</span>
                  </button>
                </div>
              </div>
            )}

            {history.map((msg, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}
              >
                <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                  msg.role === 'user' ? 'bg-cyan-500 text-slate-900' : 'bg-slate-700 text-cyan-400'
                }`}>
                  {msg.role === 'user' ? <TargetIcon className="w-5 h-5" /> : <EchoBotMascot size="xs" />}
                </div>
                
                <div className={`max-w-[85%] space-y-2`}>
                   {msg.contextLabel && (
                       <span className="text-[10px] uppercase tracking-wider text-slate-500 font-bold bg-slate-800 px-2 py-0.5 rounded">
                           Context: {msg.contextLabel}
                       </span>
                   )}
                  <div className={`p-3 rounded-2xl text-sm leading-relaxed ${
                    msg.role === 'user' 
                      ? 'bg-cyan-600/20 border border-cyan-500/30 text-cyan-50 rounded-tr-none' 
                      : 'bg-slate-800 border border-slate-700 text-slate-300 rounded-tl-none'
                  } ${msg.isError ? 'border-red-500/50 bg-red-900/20 text-red-200' : ''}`}>
                    {msg.content}
                  </div>
                  
                  {/* Sources/Grounding */}
                  {msg.sources && msg.sources.length > 0 && (
                      <div className="flex flex-wrap gap-2 mt-2">
                          {msg.sources.map((s, i) => (
                              <a key={i} href={s.uri} target="_blank" rel="noopener noreferrer" 
                                 className="text-[10px] bg-slate-900 border border-slate-700 text-cyan-400 px-2 py-1 rounded-full hover:border-cyan-500 transition-colors flex items-center gap-1">
                                  <span className="w-1 h-1 bg-green-500 rounded-full"></span>
                                  {s.title}
                              </a>
                          ))}
                      </div>
                  )}

                  {/* Render Mnemonics if present */}
                  {msg.mnemonics && (
                      <div className="grid gap-2 mt-2">
                          {msg.mnemonics.map((m, i) => (
                              <div key={i} className="bg-slate-900/80 border border-indigo-500/30 p-3 rounded-lg">
                                  <div className="flex justify-between items-start mb-1">
                                      <h4 className="text-indigo-400 font-bold text-xs">{m.title}</h4>
                                      <span className="text-[10px] bg-indigo-900/50 text-indigo-300 px-1.5 py-0.5 rounded font-mono">{m.code}</span>
                                  </div>
                                  <p className="text-xs text-slate-400">{m.explanation}</p>
                              </div>
                          ))}
                      </div>
                  )}
                </div>
              </motion.div>
            ))}
            
            {isLoading && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex gap-3">
                 <div className="w-8 h-8 rounded-full bg-slate-700 text-cyan-400 flex items-center justify-center">
                    <EchoBotMascot size="xs" isThinking />
                 </div>
                 <div className="bg-slate-800/50 border border-slate-700 p-3 rounded-2xl rounded-tl-none flex items-center gap-2">
                    <span className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></span>
                    <span className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
                    <span className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
                 </div>
              </motion.div>
            )}
            
            <div ref={chatEndRef} />
          </div>

          {/* Input Area */}
          <div className="p-4 bg-slate-900 border-t border-cyan-500/20">
            <div className="relative flex items-center gap-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                placeholder="Enter command..."
                disabled={isLoading}
                className="flex-1 bg-slate-800/50 border border-slate-700 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-cyan-500/50 focus:bg-slate-800 transition-all placeholder:text-slate-600 disabled:opacity-50"
              />
              
              <button
                onClick={() => setIsVoiceActive(!isVoiceActive)}
                className={`p-3 rounded-xl transition-all ${
                  isVoiceActive 
                    ? 'bg-red-500/20 text-red-400 border border-red-500/50 animate-pulse' 
                    : 'bg-slate-800 text-slate-400 hover:text-cyan-400 hover:bg-slate-700'
                }`}
              >
                <SpeakerWaveIcon className="w-5 h-5" />
              </button>
              
              <button
                onClick={() => handleSend()}
                disabled={!input.trim() || isLoading}
                className="p-3 bg-cyan-600 hover:bg-cyan-500 text-white rounded-xl shadow-lg shadow-cyan-900/20 disabled:opacity-50 disabled:cursor-not-allowed transition-all hover:scale-105 active:scale-95"
              >
                <ChevronRightIcon className="w-5 h-5" />
              </button>
            </div>
            
            {/* Live Voice Link (Simulated) */}
            {isVoiceActive && (
                 <div className="mt-3">
                     <LiveVoiceLink isActive={isVoiceActive} onEndCall={() => setIsVoiceActive(false)} />
                 </div>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default AIAssistant;
